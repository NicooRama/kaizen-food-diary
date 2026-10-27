import {Route} from "react-router-dom";
import {SignInPage} from "./sign-in/SignInPage";
import {LogoutPage} from "./logout/LogoutPage";

export const authenticationRoutes = () => {
    const key = (index: number) => `AuthRoute-${index}`;

    return ([
        <Route key={key(1)} path={"/ingresar"} element={<SignInPage/>}/>,
        <Route key={key(2)} path={"/salir"} element={<LogoutPage/>}/>,
    ])
};
