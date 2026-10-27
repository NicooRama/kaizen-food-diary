import {constants} from "http2";
import {ApiError} from "@consus/node-core";
import {FoodModel} from "../foods/food.model";
import {DishModel} from "../dishes/dish.model";
import {DietModel} from "../diets/diet.model";
import {ProfileModel} from "../profile/profile.model";
import {SEED_DIETS, SEED_DISHES, SEED_FOODS, SEED_MEALS, SEED_PROFILE} from "./seed.data";

export const seedMessages = {
    LOADED: 'Plan de ejemplo cargado',
    NOT_EMPTY: 'Ya tenés ingredientes, platos o dietas: el plan de ejemplo solo se carga en una cuenta vacía',
};

/**
 * Carga el plan de ejemplo en una cuenta vacía.
 *
 * Solo en una vacía: mezclado con datos propios dejaría ingredientes duplicados
 * ("Huevo" dos veces) y una segunda dieta "Volumen" que nadie pidió.
 */
export const loadSamplePlan = async (userId: string) => {
    const [foods, dishes, diets] = await Promise.all([
        FoodModel.countDocuments({userId}),
        DishModel.countDocuments({userId}),
        DietModel.countDocuments({userId}),
    ]);
    if (foods || dishes || diets) {
        throw new ApiError(constants.HTTP_STATUS_CONFLICT, 'Account not empty', seedMessages.NOT_EMPTY);
    }

    const createdFoods = await FoodModel.insertMany(SEED_FOODS.map(({key: _key, unitWeight, ...food}) => ({
        ...food,
        unitWeight: unitWeight ?? null,
        userId,
    })));
    const foodIds = new Map(SEED_FOODS.map((food, i) => [food.key, String(createdFoods[i]._id)]));

    const createdDishes = await DishModel.insertMany(SEED_DISHES.map(dish => ({
        userId,
        code: dish.code,
        name: dish.name,
        occ: dish.occ,
        items: dish.items.map(([key, qty]) => ({foodId: foodIds.get(key), qty})),
    })));
    const dishIds = new Map(SEED_DISHES.map((dish, i) => [dish.code, String(createdDishes[i]._id)]));

    const createdDiets = await DietModel.insertMany(SEED_DIETS.map(diet => ({
        userId,
        name: diet.name,
        objective: diet.objective,
        goals: diet.goals,
        training: diet.training,
        notes: diet.notes,
        meals: SEED_MEALS.map(meal => ({...meal, options: (diet.options[meal.key] || []).map(code => dishIds.get(code))})),
    })));

    await ProfileModel.findOneAndUpdate(
        {userId},
        {$set: {...SEED_PROFILE, userId, activeDietId: String(createdDiets[0]._id)}},
        {upsert: true}
    );

    return {foods: createdFoods.length, dishes: createdDishes.length, diets: createdDiets.length};
};
