export interface Profile {
    startWeight: number | null;
    targetWeight: number | null;
    activeDietId: string | null;
}

export const emptyProfile = (): Profile => ({startWeight: null, targetWeight: null, activeDietId: null});
