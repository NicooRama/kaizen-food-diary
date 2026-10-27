import {ReactNode} from "react";
import {Text} from "@consus/react-ui";
import {Totals} from "../../foods/food.interface";
import {fmt} from "../format.utils";

/* Calorías y macros de lo que se está armando, sobre el fondo hundido que lo
   separa del formulario. `children` va a la derecha (la diferencia con la receta). */
export const TotalsBar = ({totals, children}: { totals: Totals, children?: ReactNode }) => {
    const cells = [
        {v: fmt(totals.kcal), l: 'kcal'},
        {v: fmt(totals.p) + ' g', l: 'proteína'},
        {v: fmt(totals.c) + ' g', l: 'carbohidratos'},
        {v: fmt(totals.g) + ' g', l: 'grasas'},
    ];
    return (
        <div className={'flex flex-wrap items-center gap-[var(--consus-space-5)] rounded-[var(--consus-radius-lg)] bg-surface-sunken p-[var(--consus-space-4)]'}>
            {cells.map(c => (
                <div key={c.l} className={'flex flex-col'}>
                    <Text size={'md'} weight={'bold'}>{c.v}</Text>
                    <Text size={'xxs'} color={'subtle'}>{c.l}</Text>
                </div>
            ))}
            {children}
        </div>
    );
};
