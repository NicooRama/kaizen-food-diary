import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {UtensilService} from "./utensil.service";
import {Utensil, UtensilPayload} from "./utensil.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";

export const utensilsKey = ['utensils'];

const EMPTY: Utensil[] = [];

export const useUtensils = (): [Utensil[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: utensilsKey, queryFn: UtensilService.all, enabled: isLoggedIn});
    return [data || EMPTY, isPending];
};

export const useSaveUtensil = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, utensil}: { id?: string, utensil: UtensilPayload }) =>
            id ? UtensilService.update(id, utensil) : UtensilService.create(utensil),
        onSuccess: (saved) => {
            queryClient.setQueryData<Utensil[]>(utensilsKey, (old = []) =>
                old.some(u => u._id === saved._id) ? old.map(u => u._id === saved._id ? saved : u) : [...old, saved]);
            NotifierService.showSuccess('Utensilio guardado');
        },
        onError: () => NotifierService.showError('No se pudo guardar el utensilio'),
    });
};

export const useRemoveUtensil = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: UtensilService.remove,
        onSuccess: (_, id) => {
            queryClient.setQueryData<Utensil[]>(utensilsKey, (old = []) => old.filter(u => u._id !== id));
        },
        onError: () => NotifierService.showError('No se pudo eliminar el utensilio'),
    });
};
