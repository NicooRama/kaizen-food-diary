import {Button, EmptyState} from "@consus/react-ui";
import {useNavigate} from "react-router-dom";
import {useLoadSamplePlan} from "../../profile/profile.hooks";

/**
 * Lo que ve una cuenta sin dieta. El diario mide todo contra la dieta activa, así
 * que sin una no hay nada que mostrar: se ofrece cargar el plan de ejemplo
 * completo o arrancar una propia.
 */
export const Onboarding = () => {
    const navigate = useNavigate();
    const loadSample = useLoadSamplePlan();
    return (
        <EmptyState
            title={'Arrancá tu diario'}
            description={'Todo se mide contra una dieta: sus comidas, sus opciones y sus objetivos diarios. Podés cargar el plan '
                + '«Volumen low FODMAP» con 52 ingredientes, 18 platos y 2 dietas para probar, o armar la tuya desde cero.'}
            action={<div className={'flex flex-wrap justify-center gap-[var(--consus-space-2)]'}>
                <Button intent={'brand'} loading={loadSample.isPending} onClick={() => loadSample.mutate()}>Cargar plan de ejemplo</Button>
                <Button intent={'neutral'} variant={'outline'} onClick={() => navigate('/dietas')}>Crear mi dieta</Button>
            </div>}
            minHeight={360}
        />
    );
};
