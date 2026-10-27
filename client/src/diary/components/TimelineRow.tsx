import {ReactNode} from "react";
import {Text} from "@consus/react-ui";

/* Una fila del timeline: la hora y el punto a la izquierda, el contenido a la derecha. */
export const TimelineRow = ({time, dot, children}: { time: string, dot: string, children: ReactNode }) => (
    <div className={'grid grid-cols-[56px_minmax(0,1fr)] gap-[var(--consus-space-4)]'}>
        <div className={'flex flex-col items-center gap-[var(--consus-space-2)] pt-[var(--consus-space-4)]'}>
            <Text size={'sm'} weight={'bold'}>{time}</Text>
            <span aria-hidden className={'size-[12px] rounded-full'}
                  style={{background: dot, boxShadow: `0 0 0 4px var(--consus-bg-canvas), 0 0 0 5px ${dot}`}}/>
            <span aria-hidden className={'min-h-[16px] w-[2px] flex-1 bg-line-muted'}/>
        </div>
        {children}
    </div>
);
