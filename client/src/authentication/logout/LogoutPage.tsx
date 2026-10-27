import {useEffect} from "react";
import {useAuth0} from "@auth0/auth0-react";
import {useQueryClient} from "@tanstack/react-query";
import {deleteAuthorizationHeader} from "../../core/axios";
import {basePath} from "../../core/config";

export const LogoutPage = () => {
    const {logout} = useAuth0();
    const queryClient = useQueryClient();

    useEffect(() => {
        /* El diario de quien sale no puede quedar en memoria para el próximo que entre. */
        queryClient.clear();
        deleteAuthorizationHeader();
        logout({
            logoutParams: {returnTo: `${window.location.origin}${basePath}/`},
        });
    }, [logout, queryClient]);

    return (<div/>);
};
