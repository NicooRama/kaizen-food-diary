import {useCallback, useMemo} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {DishService} from "./dish.service";
import {Dish, DishPayload} from "./dish.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";
import {dietsKey} from "../diets/diet.hooks";

export const dishesKey = ['dishes'];

const EMPTY: Dish[] = [];

export const useDishes = (): [Dish[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: dishesKey, queryFn: DishService.all, enabled: isLoggedIn});
    return [data || EMPTY, isPending];
};

export const useDishLookup = () => {
    const [dishes] = useDishes();
    const byId = useMemo(() => new Map(dishes.map(d => [d._id, d])), [dishes]);
    return useCallback((id?: string | null): Dish | undefined => id ? byId.get(id) : undefined, [byId]);
};

export const useSaveDish = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, dish}: { id?: string, dish: DishPayload }) =>
            id ? DishService.update(id, dish) : DishService.create(dish),
        onSuccess: (saved) => {
            queryClient.setQueryData<Dish[]>(dishesKey, (old = []) =>
                old.some(d => d._id === saved._id) ? old.map(d => d._id === saved._id ? saved : d) : [...old, saved]);
            NotifierService.showSuccess('Plato guardado');
        },
        onError: () => NotifierService.showError('No se pudo guardar el plato'),
    });
};

/* Borrar un plato lo saca también de las dietas (lo hace el server): se
   recargan para que el editor no muestre una opción que ya no existe. */
export const useRemoveDish = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: DishService.remove,
        onSuccess: (_, id) => {
            queryClient.setQueryData<Dish[]>(dishesKey, (old = []) => old.filter(d => d._id !== id));
            return queryClient.invalidateQueries({queryKey: dietsKey});
        },
        onError: () => NotifierService.showError('No se pudo eliminar el plato'),
    });
};
