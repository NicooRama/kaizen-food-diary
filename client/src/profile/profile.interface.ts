export interface Profile {
    startWeight: number | null;
    targetWeight: number | null;
    activeDietId: string | null;
    /* Lo decide el server (no se guarda): habilita editar la información compartida. */
    isAdmin?: boolean;
}

export const emptyProfile = (): Profile => ({startWeight: null, targetWeight: null, activeDietId: null});
