import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {ProfileService} from "./profile.service";
import {emptyProfile, Profile} from "./profile.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";

export const profileKey = ['profile'];

/* Constante de módulo: el valor es dependencia de efectos en quien lo usa. */
const EMPTY = emptyProfile();

export const useProfile = (): [Profile, boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: profileKey, queryFn: ProfileService.find, enabled: isLoggedIn});
    return [data || EMPTY, isPending];
};

export const useSaveProfile = (successMessage?: string) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ProfileService.save,
        onSuccess: (saved) => {
            queryClient.setQueryData(profileKey, saved);
            if (successMessage) NotifierService.showSuccess(successMessage);
        },
        onError: () => NotifierService.showError('No se pudo guardar'),
    });
};

/* El plan de ejemplo toca todo: ingredientes, platos, dietas y perfil. */
export const useLoadSamplePlan = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ProfileService.loadSamplePlan,
        onSuccess: async (res) => {
            await queryClient.invalidateQueries();
            NotifierService.showSuccess(res.message);
        },
        onError: (error: any) => NotifierService.showError(error?.response?.data?.friendlyMessage || 'No se pudo cargar el plan de ejemplo'),
    });
};
