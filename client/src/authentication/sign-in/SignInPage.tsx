import {useEffect} from "react";
import {useAuth0} from "@auth0/auth0-react";
import {Navigate, useLocation} from "react-router-dom";
import {Loader} from "@consus/react-ui";

/* El login lo hace Auth0 (Universal Login): esta pantalla solo redirige. */
export const SignInPage = () => {
    const {loginWithRedirect, isAuthenticated, isLoading} = useAuth0();
    const {state}: any = useLocation();

    useEffect(() => {
        if (isLoading || isAuthenticated) {
            return;
        }
        loginWithRedirect({
            appState: {returnTo: state?.from?.pathname ?? "/hoy"},
        });
    }, [isLoading, isAuthenticated, loginWithRedirect, state]);

    if (isAuthenticated) return <Navigate to={'/hoy'} replace/>;

    return <div className={'flex h-[80vh] items-center justify-center'}><Loader/></div>;
};
