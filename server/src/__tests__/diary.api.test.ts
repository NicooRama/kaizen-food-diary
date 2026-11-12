import request from 'supertest';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server';
import {app} from '../app';
import {config} from '../core/config';

let mongo: MongoMemoryServer;

const AUTH = {Authorization: 'Bearer test'};
const OTHER_USER = {...AUTH, 'x-test-user': 'auth0|other-user'};

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

describe('auth', () => {
    it('rechaza pedidos sin token', async () => {
        const res = await request(app).get('/food-diary/api/foods');
        expect(res.status).toBe(401);
    });
});

describe('plan de ejemplo', () => {
    it('carga ingredientes, platos, dietas y deja activa la primera', async () => {
        const res = await request(app).post('/food-diary/api/seed/sample-plan').set(AUTH);
        expect(res.status).toBe(200);
        expect(res.body.data).toEqual({foods: 52, dishes: 18, diets: 2});

        const [diets, profile, dishes] = await Promise.all([
            request(app).get('/food-diary/api/diets').set(AUTH),
            request(app).get('/food-diary/api/profile').set(AUTH),
            request(app).get('/food-diary/api/dishes').set(AUTH),
        ]);
        const volumen = diets.body.find(d => d.name === 'Volumen low FODMAP');
        expect(profile.body.activeDietId).toBe(String(volumen._id));
        expect(profile.body.targetWeight).toBe(70);
        const dishIds = new Set(dishes.body.map(d => String(d._id)));
        volumen.meals.forEach(meal => meal.options.forEach(id => expect(dishIds.has(id)).toBe(true)));
    });

    it('no se carga dos veces', async () => {
        const res = await request(app).post('/food-diary/api/seed/sample-plan').set(AUTH);
        expect(res.status).toBe(409);
    });

    it('no mezcla datos entre usuarios', async () => {
        const res = await request(app).get('/food-diary/api/foods').set(OTHER_USER);
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });
});

describe('ingredientes', () => {
    it('exige el peso de cada unidad cuando se mide por unidad', async () => {
        const res = await request(app).post('/food-diary/api/foods').set(AUTH).send({name: 'Mandarina', unit: 'u'});
        expect(res.status).toBe(400);
    });

    it('no deja editar el ingrediente de otro usuario', async () => {
        const foods = await request(app).get('/food-diary/api/foods').set(AUTH);
        const res = await request(app).patch(`/food-diary/api/foods/${foods.body[0]._id}`).set(OTHER_USER).send({name: 'Hackeado'});
        expect(res.status).toBe(401);
    });

    it('sin clave de OpenAI la búsqueda de macros con IA responde 503', async () => {
        const res = await request(app).get('/food-diary/api/foods/macros').query({q: 'arroz'}).set(AUTH);
        expect(res.status).toBe(503);
    });

    it('normaliza las variantes que devuelve OpenAI', async () => {
        config.openAi.apiKey = 'test-key';
        const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({
            choices: [{message: {content: JSON.stringify({results: [{name: 'Huevo entero', kcal: 143.4, p: 12.56, c: 0.7, g: 9.5, unitWeight: 50.4}]})}}],
        })));
        try {
            const res = await request(app).get('/food-diary/api/foods/macros').query({q: 'huevo'}).set(AUTH);
            expect(res.status).toBe(200);
            expect(res.body).toEqual([{id: 'ai-0', name: 'Huevo entero', img: null, kcal: 143, p: 12.6, c: 0.7, g: 9.5, unitWeight: 50}]);
        } finally {
            fetchMock.mockRestore();
            config.openAi.apiKey = undefined;
        }
    });

    it('la foto con IA de un plato pide los ingredientes', async () => {
        const res = await request(app).post('/food-diary/api/dishes/photo-ai').set(AUTH).send({name: 'Arroz con huevo', items: []});
        expect(res.status).toBe(400);
    });

    it('genera la foto de un plato con sus ingredientes', async () => {
        config.openAi.apiKey = 'test-key';
        const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({data: [{b64_json: 'AAAA'}]})));
        try {
            const res = await request(app).post('/food-diary/api/dishes/photo-ai').set(AUTH)
                .send({name: 'Arroz con huevo', items: [{name: 'Arroz blanco cocido', qty: 200, unit: 'g'}, {name: 'Huevo', qty: 2, unit: 'u'}]});
            expect(res.status).toBe(200);
            expect(res.body.photo).toBe('data:image/jpeg;base64,AAAA');
            const prompt = JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).prompt;
            expect(prompt).toContain('200 g of Arroz blanco cocido');
            expect(prompt).toContain('2 units of Huevo');
        } finally {
            fetchMock.mockRestore();
            config.openAi.apiKey = undefined;
        }
    });
});

describe('diario', () => {
    const entry = (foodId: string, overrides = {}) => ({
        date: '2026-10-20', time: '14:10', occ: 'alm', dishId: null,
        items: [{foodId, qty: 100}], note: '', ...overrides,
    });

    it('registrar de nuevo una comida del plan reemplaza a la anterior, un extra se suma', async () => {
        const foods = await request(app).get('/food-diary/api/foods').set(AUTH);
        const foodId = String(foods.body[0]._id);

        await request(app).post('/food-diary/api/entries').set(AUTH).send(entry(foodId));
        await request(app).post('/food-diary/api/entries').set(AUTH).send(entry(foodId, {time: '14:30'}));
        await request(app).post('/food-diary/api/entries').set(AUTH).send(entry(foodId, {occ: 'extra', time: '16:00'}));
        await request(app).post('/food-diary/api/entries').set(AUTH).send(entry(foodId, {occ: 'extra', time: '18:00'}));

        const res = await request(app).get('/food-diary/api/diary?from=2026-10-20&to=2026-10-20').set(AUTH);
        expect(res.status).toBe(200);
        const lunches = res.body.entries.filter(e => e.occ === 'alm');
        expect(lunches).toHaveLength(1);
        expect(lunches[0].time).toBe('14:30');
        expect(res.body.entries.filter(e => e.occ === 'extra')).toHaveLength(2);
    });

    it('guarda nota, hábitos y cambios de opción sin pisarse', async () => {
        const dishes = await request(app).get('/food-diary/api/dishes').set(AUTH);
        const dishId = String(dishes.body[0]._id);

        await request(app).patch('/food-diary/api/days/2026-10-20').set(AUTH).send({habits: {cena: true}});
        await request(app).patch('/food-diary/api/days/2026-10-20').set(AUTH).send({note: 'Buena digestión'});
        await request(app).patch('/food-diary/api/days/2026-10-20').set(AUTH).send({habits: {picoteo: false}, overrides: {des: dishId}});

        const res = await request(app).get('/food-diary/api/diary?from=2026-10-20&to=2026-10-20').set(AUTH);
        expect(res.body.days).toEqual([{
            userId: 'auth0|test-user', date: '2026-10-20', note: 'Buena digestión',
            habits: {cena: true, picoteo: false}, overrides: {des: dishId},
        }]);

        await request(app).patch('/food-diary/api/days/2026-10-20').set(AUTH).send({overrides: {des: null}});
        const cleared = await request(app).get('/food-diary/api/diary?from=2026-10-20&to=2026-10-20').set(AUTH);
        expect(cleared.body.days[0].overrides).toEqual({});
    });

    it('rechaza rangos inválidos', async () => {
        const res = await request(app).get('/food-diary/api/diary?from=2026-10-20&to=2026-10-01').set(AUTH);
        expect(res.status).toBe(400);
    });

    it('lista los pesos ordenados', async () => {
        await request(app).post('/food-diary/api/events').set(AUTH).send({date: '2026-10-21', time: '08:30', type: 'peso', title: 'Peso', value: '64,1', detail: ''});
        await request(app).post('/food-diary/api/events').set(AUTH).send({date: '2026-10-19', time: '08:30', type: 'peso', title: 'Peso', value: '63,9', detail: ''});
        const res = await request(app).get('/food-diary/api/events/weights').set(AUTH);
        expect(res.body.map(e => e.value)).toEqual(['63,9', '64,1']);
    });
});

describe('dietas', () => {
    it('borrar un plato lo saca de las opciones de las dietas', async () => {
        const dishes = await request(app).get('/food-diary/api/dishes').set(AUTH);
        const dishId = String(dishes.body.find(d => d.code === 'D1')._id);
        const res = await request(app).delete(`/food-diary/api/dishes/${dishId}`).set(AUTH);
        expect(res.status).toBe(200);
        const diets = await request(app).get('/food-diary/api/diets').set(AUTH);
        diets.body.forEach(diet => diet.meals.forEach(meal => expect(meal.options).not.toContain(dishId)));
    });

    it('al borrar la dieta activa pasa a estar activa otra', async () => {
        const profile = await request(app).get('/food-diary/api/profile').set(AUTH);
        const res = await request(app).delete(`/food-diary/api/diets/${profile.body.activeDietId}`).set(AUTH);
        expect(res.status).toBe(200);
        const [after, diets] = await Promise.all([request(app).get('/food-diary/api/profile').set(AUTH), request(app).get('/food-diary/api/diets').set(AUTH)]);
        expect(diets.body).toHaveLength(1);
        expect(after.body.activeDietId).toBe(String(diets.body[0]._id));

        const last = await request(app).delete(`/food-diary/api/diets/${diets.body[0]._id}`).set(AUTH);
        expect(last.status).toBe(409);
    });
});

describe('fotos en consus-storage', () => {
    const FOOD = {name: 'Manzana', unit: 'g', kcal: 52};
    const stored = (name: string) => `https://storage.test/${name}`;
    let fetchMock: jest.SpyInstance;

    beforeEach(() => {
        config.storageApi.url = 'https://storage.test';
        config.storageApi.apiKey = 'storage-key';
        fetchMock = jest.spyOn(global, 'fetch').mockImplementation(async (url, init) => {
            const body = JSON.parse(String(init?.body));
            return new Response(JSON.stringify(String(url).endsWith('/folders') ? {result: 'CREATED'} : {previewLink: stored(body.name)}));
        });
    });

    afterEach(() => {
        fetchMock.mockRestore();
        config.storageApi.url = undefined;
        config.storageApi.apiKey = undefined;
    });

    const uploads = () => fetchMock.mock.calls.filter(([url]) => String(url).includes('/api/storage/files'));

    it('sube la foto de un ingrediente nuevo y guarda el link, con el id del documento como nombre', async () => {
        const res = await request(app).post('/food-diary/api/foods').set(AUTH).send({...FOOD, photo: 'data:image/jpeg;base64,AAAA'});
        expect(res.status).toBe(200);
        expect(res.body.data.photo).toBe(stored(res.body.data._id));
        const [url, init] = uploads()[0];
        expect(String(url)).toBe('https://storage.test/api/storage/files/base64');
        expect((init?.headers as any)['x-api-key']).toBe('storage-key');
        expect(JSON.parse(String(init?.body))).toMatchObject({data: 'data:image/jpeg;base64,AAAA', path: 'FoodDiary/Foods'});
    });

    it('sube por link una foto externa de un plato', async () => {
        const res = await request(app).post('/food-diary/api/dishes').set(AUTH)
            .send({name: 'Ensalada', occ: 'alm', items: [], photo: 'https://encrypted-tbn0.gstatic.com/images?q=x'});
        expect(res.status).toBe(200);
        expect(res.body.data.photo).toBe(stored(res.body.data._id));
        const [url, init] = uploads()[0];
        expect(String(url)).toBe('https://storage.test/api/storage/files');
        expect(JSON.parse(String(init?.body))).toMatchObject({url: 'https://encrypted-tbn0.gstatic.com/images?q=x', path: 'FoodDiary/Dishes'});
    });

    it('no vuelve a subir la foto si no cambió', async () => {
        const created = await request(app).post('/food-diary/api/foods').set(AUTH).send({...FOOD, photo: 'data:image/jpeg;base64,AAAA'});
        fetchMock.mockClear();
        const res = await request(app).patch(`/food-diary/api/foods/${created.body.data._id}`).set(AUTH).send({kcal: 60, photo: created.body.data.photo});
        expect(res.status).toBe(200);
        expect(uploads()).toHaveLength(0);
    });

    it('sube la foto de un utensilio a su carpeta y guarda el link', async () => {
        const res = await request(app).post('/food-diary/api/utensils').set(AUTH)
            .send({name: 'Tupper chico', type: 'tupper', weight: 95, photo: 'data:image/jpeg;base64,BBBB'});
        expect(res.status).toBe(200);
        expect(res.body.data.photo).toBe(stored(res.body.data._id));
        const [url, init] = uploads()[0];
        expect(String(url)).toBe('https://storage.test/api/storage/files/base64');
        expect(JSON.parse(String(init?.body))).toMatchObject({name: res.body.data._id, data: 'data:image/jpeg;base64,BBBB', path: 'FoodDiary/Utensils'});
    });

    it('si consus-storage falla, guarda la foto como vino', async () => {
        fetchMock.mockResolvedValue(new Response(JSON.stringify({message: 'caído'}), {status: 500}));
        const res = await request(app).post('/food-diary/api/foods').set(AUTH).send({...FOOD, photo: 'data:image/jpeg;base64,AAAA'});
        expect(res.status).toBe(200);
        expect(res.body.data.photo).toBe('data:image/jpeg;base64,AAAA');
    });
});

describe('verduras', () => {
    it('carga las iniciales una sola vez y las devuelve ordenadas', async () => {
        const {seedVegetables, INITIAL_VEGETABLES} = await import('../vegetables/vegetable.seed');
        expect(await seedVegetables()).toBe(INITIAL_VEGETABLES.length);
        expect(await seedVegetables()).toBe(0);

        const res = await request(app).get('/food-diary/api/vegetables').set(OTHER_USER);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(INITIAL_VEGETABLES.length);
        expect(res.body[0].name).toBe('Ajo (por diente)');
        expect(res.body.find(v => v.name === 'Papa')).toMatchObject({avg: 170, places: ['alacena'], maxTime: '1–2 semanas'});
    });

    it('rechaza pedidos sin token', async () => {
        const res = await request(app).get('/food-diary/api/vegetables');
        expect(res.status).toBe(401);
    });
});

describe('alta, edición y baja de verduras', () => {
    const URL = '/food-diary/api/vegetables';
    const BERENJENA = {name: 'Berenjena', avg: 300, large: 400, small: 200, places: ['heladera'], method: 'Heladera, sin lavar.', maxTime: '1 semana', maxDays: 7};

    it('crea, edita y borra una verdura', async () => {
        const created = await request(app).post(URL).set(AUTH).send(BERENJENA);
        expect(created.status).toBe(200);
        const id = created.body.data._id;

        const updated = await request(app).patch(`${URL}/${id}`).set(AUTH).send({avg: 280, places: ['heladera', 'alacena']});
        expect(updated.status).toBe(200);
        expect(updated.body.data).toMatchObject({avg: 280, places: ['heladera', 'alacena'], name: 'Berenjena'});

        const removed = await request(app).delete(`${URL}/${id}`).set(AUTH);
        expect(removed.status).toBe(200);
        const list = await request(app).get(URL).set(AUTH);
        expect(list.body.some(v => v.name === 'Berenjena')).toBe(false);
    });

    it('exige los pesos y al menos un lugar', async () => {
        const res = await request(app).post(URL).set(AUTH).send({...BERENJENA, places: [], avg: undefined});
        expect(res.status).toBe(400);
    });

    it('no deja repetir el nombre', async () => {
        const res = await request(app).post(URL).set(AUTH).send({...BERENJENA, name: 'Papa'});
        expect(res.status).toBe(409);
    });

    it('solo un administrador puede crear, editar o borrar', async () => {
        const list = await request(app).get(URL).set(OTHER_USER);
        expect(list.status).toBe(200);
        const papa = list.body.find(v => v.name === 'Papa');

        const [created, updated, removed] = await Promise.all([
            request(app).post(URL).set(OTHER_USER).send(BERENJENA),
            request(app).patch(`${URL}/${papa._id}`).set(OTHER_USER).send({avg: 1}),
            request(app).delete(`${URL}/${papa._id}`).set(OTHER_USER),
        ]);
        expect([created.status, updated.status, removed.status]).toEqual([403, 403, 403]);
        const after = await request(app).get(URL).set(OTHER_USER);
        expect(after.body.find(v => v.name === 'Papa').avg).toBe(170);
    });

    it('guarda la foto de una verdura', async () => {
        const list = await request(app).get(URL).set(AUTH);
        const papa = list.body.find(v => v.name === 'Papa');
        const photo = 'data:image/jpeg;base64,AAAA';
        const res = await request(app).patch(`${URL}/${papa._id}`).set(AUTH).send({photo});
        expect(res.status).toBe(200);
        expect(res.body.data.photo).toBe(photo);
    });

    it('el perfil dice si el usuario es administrador', async () => {
        const [admin, other] = await Promise.all([
            request(app).get('/food-diary/api/profile').set(AUTH),
            request(app).get('/food-diary/api/profile').set(OTHER_USER),
        ]);
        expect(admin.body.isAdmin).toBe(true);
        expect(other.body.isAdmin).toBe(false);
    });
});

describe('utensilios', () => {
    it('crea, lista, edita y borra un utensilio', async () => {
        const created = await request(app).post('/food-diary/api/utensils').set(AUTH)
            .send({name: 'Olla grande', type: 'olla', weight: 1250});
        expect(created.status).toBe(200);
        const id = created.body.data._id;

        const list = await request(app).get('/food-diary/api/utensils').set(AUTH);
        expect(list.body.map(u => u.name)).toContain('Olla grande');

        const updated = await request(app).patch(`/food-diary/api/utensils/${id}`).set(AUTH).send({weight: 1240.5});
        expect(updated.body.data.weight).toBe(1240.5);

        const removed = await request(app).delete(`/food-diary/api/utensils/${id}`).set(AUTH);
        expect(removed.status).toBe(200);
    });

    it('exige nombre y peso', async () => {
        const res = await request(app).post('/food-diary/api/utensils').set(AUTH).send({name: 'Taza'});
        expect(res.status).toBe(400);
    });

    it('no deja ver ni editar los utensilios de otro usuario', async () => {
        const created = await request(app).post('/food-diary/api/utensils').set(AUTH).send({name: 'Taza', type: 'taza', weight: 310});
        const list = await request(app).get('/food-diary/api/utensils').set(OTHER_USER);
        expect(list.body).toEqual([]);
        const res = await request(app).patch(`/food-diary/api/utensils/${created.body.data._id}`).set(OTHER_USER).send({weight: 1});
        expect(res.status).toBe(401);
    });
});
