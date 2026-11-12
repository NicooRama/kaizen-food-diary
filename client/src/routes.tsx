import {ReactElement} from "react";
import {Navigate, Route, Routes as RouterRoutes} from "react-router-dom";
import {authenticationRoutes} from "./authentication/authentication.routes";
import {RequireAuth} from "./shared/components/RequireAuth";
import {HomePage} from "./home/HomePage";
import {TodayPage} from "./diary/TodayPage";
import {ProgressPage} from "./progress/ProgressPage";
import {DietsPage} from "./diets/DietsPage";
import {DishesPage} from "./dishes/DishesPage";
import {FoodsPage} from "./foods/FoodsPage";
import {VegetablesPage} from "./info/VegetablesPage";
import {VegetableDetailPage} from "./info/VegetableDetailPage";
import {UtensilsPage} from "./utensils/UtensilsPage";

const privateRoute = (path: string, element: ReactElement) => (
    <Route key={path} path={path} element={<RequireAuth>{element}</RequireAuth>}/>
);

export const Routes = () => (
    <main className={'mx-auto box-border flex w-full max-w-[1240px] flex-col gap-[var(--consus-space-6)] px-[16px] pt-[20px] pb-[48px] lg:px-[40px] lg:pt-[32px] lg:pb-[64px]'}>
        <RouterRoutes>
            <Route path={'/'} element={<HomePage/>}/>
            {authenticationRoutes()}
            {privateRoute('/hoy', <TodayPage/>)}
            {privateRoute('/progreso', <ProgressPage/>)}
            {privateRoute('/dietas', <DietsPage/>)}
            {privateRoute('/platos', <DishesPage/>)}
            {privateRoute('/ingredientes', <FoodsPage/>)}
            {privateRoute('/utensilios', <UtensilsPage/>)}
            {privateRoute('/informacion/verduras', <VegetablesPage/>)}
            {privateRoute('/informacion/verduras/:id', <VegetableDetailPage/>)}
            <Route path='*' element={<Navigate to='/' replace/>}/>
        </RouterRoutes>
    </main>
);
