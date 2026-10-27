import {useAuth0} from "@auth0/auth0-react";

export const useUserData = () => {
    const {user} = useAuth0();
    return user;
}

export const useLoggedIn = () => {
    const {isAuthenticated, isLoading} = useAuth0();
    return isAuthenticated && !isLoading;
}

export const useIsAuthenticationLoading = () => {
    const {isLoading} = useAuth0();
    return isLoading;
}
