import {useCallback, useMemo} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {FoodService} from "./food.service";
import {Food, FoodPayload} from "./food.interface";
import {DELETED_FOOD, FoodLookup} from "./food.utils";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";

export const foodsKey = ['foods'];

const EMPTY: Food[] = [];

export const useFoods = (): [Food[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: foodsKey, queryFn: FoodService.all, enabled: isLoggedIn});
    return [data || EMPTY, isPending];
};

/* Busca por id sin recorrer la lista en cada renglón: los totales se recalculan
   en cada render de cada tarjeta. */
export const useFoodLookup = (): FoodLookup => {
    const [foods] = useFoods();
    const byId = useMemo(() => new Map(foods.map(f => [f._id, f])), [foods]);
    return useCallback((id: string) => byId.get(id) || DELETED_FOOD, [byId]);
};

/* El cache se actualiza con lo que devolvió el server en vez de invalidar: la
   respuesta ya es el documento guardado, y un ingrediente recién creado desde el
   buscador de un plato tiene que aparecer al toque. */
export const useSaveFood = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, food}: { id?: string, food: Partial<FoodPayload> }) =>
            id ? FoodService.update(id, food) : FoodService.create(food),
        onSuccess: (saved) => {
            queryClient.setQueryData<Food[]>(foodsKey, (old = []) =>
                old.some(f => f._id === saved._id) ? old.map(f => f._id === saved._id ? saved : f) : [...old, saved]);
        },
        onError: () => NotifierService.showError('No se pudo guardar el ingrediente'),
    });
};

export const useCreateFoods = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: FoodService.createMany,
        onSuccess: (created) => {
            queryClient.setQueryData<Food[]>(foodsKey, (old = []) => [...old, ...created]);
            NotifierService.showSuccess(created.length + ' ingredientes agregados');
        },
        onError: () => NotifierService.showError('No se pudieron agregar los ingredientes'),
    });
};

export const useRemoveFood = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: FoodService.remove,
        onSuccess: (_, id) => {
            queryClient.setQueryData<Food[]>(foodsKey, (old = []) => old.filter(f => f._id !== id));
        },
        onError: () => NotifierService.showError('No se pudo quitar el ingrediente'),
    });
};
