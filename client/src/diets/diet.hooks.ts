import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {DietService} from "./diet.service";
import {Diet, DietPayload} from "./diet.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";
import {profileKey, useProfile} from "../profile/profile.hooks";

export const dietsKey = ['diets'];

const EMPTY: Diet[] = [];

export const useDiets = (): [Diet[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: dietsKey, queryFn: DietService.all, enabled: isLoggedIn});
    return [data || EMPTY, isPending];
};

/**
 * La dieta que se está siguiendo: la del perfil o, si el perfil todavía no
 * eligió ninguna, la primera. Es `undefined` solo cuando no hay ninguna dieta.
 */
export const useActiveDiet = (): [Diet | undefined, boolean] => {
    const [diets, dietsLoading] = useDiets();
    const [profile, profileLoading] = useProfile();
    const active = diets.find(d => d._id === profile.activeDietId) || diets[0];
    return [active, dietsLoading || profileLoading];
};

export const useCreateDiet = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: DietService.create,
        onSuccess: (created) => {
            queryClient.setQueryData<Diet[]>(dietsKey, (old = []) => [...old, created]);
        },
        onError: () => NotifierService.showError('No se pudo crear la dieta'),
    });
};

/* Sin aviso de éxito: el editor autoguarda mientras se escribe, y un toast por
   tecla sería ruido. El estado se ve en el propio editor. */
export const useUpdateDiet = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, diet}: { id: string, diet: Partial<DietPayload> }) => DietService.update(id, diet),
        onSuccess: (saved) => {
            queryClient.setQueryData<Diet[]>(dietsKey, (old = []) => old.map(d => d._id === saved._id ? saved : d));
        },
        onError: () => NotifierService.showError('No se pudo guardar la dieta'),
    });
};

export const useRemoveDiet = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: DietService.remove,
        onSuccess: async (_, id) => {
            queryClient.setQueryData<Diet[]>(dietsKey, (old = []) => old.filter(d => d._id !== id));
            /* Si era la activa, el server eligió otra. */
            await queryClient.invalidateQueries({queryKey: profileKey});
            NotifierService.showSuccess('Dieta eliminada');
        },
        onError: () => NotifierService.showError('No se pudo eliminar la dieta'),
    });
};
