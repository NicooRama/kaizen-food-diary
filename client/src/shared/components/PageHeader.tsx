import {ReactNode} from "react";
import {Heading, Text} from "@consus/react-ui";

interface Props {
    eyebrow: string;
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
}

/* El encabezado de cada sección: rótulo de marca, título grande y las acciones
   a la derecha, que bajan abajo del título cuando no entran. */
export const PageHeader = ({eyebrow, title, description, actions}: Props) => (
    <header className={'flex flex-wrap items-end justify-between gap-[var(--consus-space-4)]'}>
        <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
            <Text size={'sm'} weight={'bold'} intent={'brand'} uppercase>{eyebrow}</Text>
            <Heading level={1} size={'xxlg'} leading={'tight'}>{title}</Heading>
            {description && (typeof description === 'string'
                ? <Text size={'sm'} color={'muted'}>{description}</Text>
                : description)}
        </div>
        {actions && <div className={'flex flex-wrap items-center gap-[var(--consus-space-3)]'}>{actions}</div>}
    </header>
);
