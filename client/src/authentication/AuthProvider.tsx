import React from "react";
import {Auth0Provider} from "@auth0/auth0-react";
import {basePath, config} from "../core/config";
import {history} from "../shared/history";

/* `history` es el del navegador, no el del router: no sabe del prefijo de la app. */
const onRedirectCallback = (appState) => {
    history.replace(
        basePath + (appState && appState.returnTo ? appState.returnTo : '/hoy')
    );
};

export const AuthProvider = ({children}: { children: React.ReactNode }) => {
    const auth0Config = {
        domain: config.auth0.domain,
        clientId: config.auth0.clientId,
        onRedirectCallback,
        cacheLocation: 'localstorage' as const,
        useRefreshTokens: true,
        authorizationParams: {
            redirect_uri: `${window.location.origin}${basePath}/hoy`,
            audience: config.auth0.audience,
            scope: "openid profile email offline_access",
        },
    }

    return (
        <Auth0Provider {...auth0Config}>
            {children}
        </Auth0Provider>
    );
};
