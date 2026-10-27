import {useEffect} from 'react';
import {useAuth0} from '@auth0/auth0-react';

/**
 * Apenas Auth0 confirma la sesión, pide el access token en silencio y se lo pasa
 * a `onAuthenticate` (que lo pone en axios). Igual que en stockear.
 */
export const useAuth0InitializeSession = (onAuthenticate: (token: string) => void) => {
    const {user, getAccessTokenSilently} = useAuth0();

    useEffect(() => {
        if (!user) {
            return;
        }
        getAccessTokenSilently().then(token => token && onAuthenticate(token));
    }, [user, onAuthenticate, getAccessTokenSilently]);
};
