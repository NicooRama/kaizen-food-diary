/** Lo que no pertenece a una dieta: de dónde se arrancó, a dónde se va y qué dieta se sigue. */
export interface Profile {
    userId: string;
    startWeight: number | null;
    targetWeight: number | null;
    activeDietId: string | null;
}
