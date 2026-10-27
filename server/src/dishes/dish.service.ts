import {DishModel} from "./dish.model";
import {DietModel} from "../diets/diet.model";

/**
 * Borra un plato y lo saca de las opciones de todas las dietas del usuario.
 *
 * Los registros del diario que lo usaron NO se tocan: guardan sus propios
 * ingredientes, así que siguen sumando bien aunque la receta ya no exista.
 */
export const removeDish = async (userId: string, dishId: string) => {
    await DietModel.updateMany({userId}, {$pull: {'meals.$[].options': dishId}});
    return DishModel.deleteOne({_id: dishId, userId});
};
