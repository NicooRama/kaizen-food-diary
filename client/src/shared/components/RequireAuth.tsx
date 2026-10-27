import {ReactElement} from "react";
import {Navigate, useLocation} from "react-router-dom";
import {Loader} from "@consus/react-ui";
import {useIsAuthenticationLoading, useLoggedIn} from "../../authentication/authentication.hooks";

/* Todo el diario pide sesión: sin usuario, al login de Auth0 y de vuelta acá. */
export const RequireAuth = ({children}: { children: ReactElement }): ReactElement => {
    const location = useLocation();
    const isLoggedIn = useLoggedIn();
    const isLoading = useIsAuthenticationLoading();
    if (isLoading) {
        return <div className={'flex h-[80vh] items-center justify-center'}><Loader/></div>;
    }
    if (!isLoggedIn) {
        return <Navigate to={'/ingresar'} replace state={{from: location}}/>;
    }
    return children;
};
