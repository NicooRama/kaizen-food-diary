import {Navigate, useNavigate} from "react-router-dom";
import {Button, EmptyState, Loader} from "@consus/react-ui";
import {useIsAuthenticationLoading, useLoggedIn} from "../authentication/authentication.hooks";
import {DiarioLogo} from "../shared/components/DiarioLogo";

/* La entrada: con sesión va directo a Hoy; sin sesión explica qué es y ofrece entrar. */
export const HomePage = () => {
    const isLoggedIn = useLoggedIn();
    const isLoading = useIsAuthenticationLoading();
    const navigate = useNavigate();
    if (isLoading) return <div className={'flex h-[80vh] items-center justify-center'}><Loader/></div>;
    if (isLoggedIn) return <Navigate to={'/hoy'} replace/>;
    return (
        <EmptyState
            title={<span className={'flex flex-col items-center gap-[var(--consus-space-4)]'}><DiarioLogo size={88}/>Mi diario alimenticio</span>}
            description={'Registrá lo que comés contra tu dieta: las opciones de cada comida, tus hábitos, tus entrenamientos '
                + 'y la evolución de tu peso, todo en un solo lugar.'}
            action={<Button intent={'brand'} onClick={() => navigate('/ingresar')}>Ingresar</Button>}
            minHeight={'70vh'}
        />
    );
};
