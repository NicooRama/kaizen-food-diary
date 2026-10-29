import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {VegetableService} from "./vegetable.service";
import {Vegetable, VegetablePayload} from "./vegetable.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";

export const vegetablesKey = ['vegetables'];

const EMPTY: Vegetable[] = [];

const byName = (a: Vegetable, b: Vegetable) => a.name.localeCompare(b.name);

/* La guía casi no cambia: no hace falta volver a pedirla en cada visita. */
export const useVegetables = (): [Vegetable[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: vegetablesKey, queryFn: VegetableService.all, enabled: isLoggedIn, staleTime: Infinity});
    return [data || EMPTY, isPending];
};

/* Como con los ingredientes, el cache se actualiza con el documento que devolvió
   el server en vez de volver a pedir la lista. */
export const useSaveVegetable = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, vegetable}: { id?: string, vegetable: VegetablePayload }) =>
            id ? VegetableService.update(id, vegetable) : VegetableService.create(vegetable),
        onSuccess: (saved) => {
            queryClient.setQueryData<Vegetable[]>(vegetablesKey, (old = []) =>
                (old.some(v => v._id === saved._id) ? old.map(v => v._id === saved._id ? saved : v) : [...old, saved]).sort(byName));
        },
        onError: (error: any) => NotifierService.showError(error?.response?.status === 409
            ? 'Ya existe una verdura con ese nombre'
            : 'No se pudo guardar la verdura'),
    });
};

export const useRemoveVegetable = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: VegetableService.remove,
        onSuccess: (_, id) => {
            queryClient.setQueryData<Vegetable[]>(vegetablesKey, (old = []) => old.filter(v => v._id !== id));
        },
        onError: () => NotifierService.showError('No se pudo quitar la verdura'),
    });
};
