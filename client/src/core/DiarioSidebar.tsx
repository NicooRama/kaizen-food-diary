import React, {useCallback, useMemo} from 'react';
import {Link} from 'react-router-dom';
import {AppSidebar, Button, fontAwesomeToIcon, Meter, SidebarNavSection, Text, useActiveSidebarButton} from '@consus/react-ui';
import {faBowlFood, faCalendarDay, faCarrot, faChartLine, faClipboardList, faKitchenSet, faLeaf} from '@fortawesome/free-solid-svg-icons';
import {setAuthorizationHeader} from './axios';
import {useAuth0InitializeSession} from '../authentication/auth0Session.hooks';
import {useIsAuthenticationLoading, useLoggedIn, useUserData} from '../authentication/authentication.hooks';
import {useDiaryModals} from '../diary/DiaryModals';
import {useCurrentDiaryDate} from '../diary/diaryDate.hooks';
import {useWeights} from '../diary/diary.hooks';
import {useProfile} from '../profile/profile.hooks';
import {useActiveDiet} from '../diets/diet.hooks';
import {weekAverage} from '../progress/progress.utils';
import {addDays, mondayOf, todayIso} from '../shared/date.utils';
import {kg, num} from '../shared/format.utils';
import {DiarioLogo} from '../shared/components/DiarioLogo';

/* La mini tarjeta de objetivo del pie: el promedio de esta semana (o de la
   anterior) contra el peso objetivo. */
const GoalMini = () => {
    const [profile] = useProfile();
    const [weights] = useWeights();
    const {startWeight: start, targetWeight: target} = profile;
    if (start == null || target == null || start === target) return null;
    const mon = mondayOf(todayIso());
    const last = weights.length ? num(weights[weights.length - 1].value) : start;
    const cur = weekAverage(weights, mon) ?? weekAverage(weights, addDays(mon, -7)) ?? last;
    const gaining = target > start;
    const advanced = Math.max(0, gaining ? cur - start : start - cur);
    return (
        <Link to={'/progreso'} className={'flex flex-col gap-[6px] rounded-[var(--consus-radius-lg)] bg-brand-soft p-[12px] no-underline'}>
            <Text size={'xxs'} weight={'bold'} intent={'brand'} uppercase>Objetivo</Text>
            <Text size={'sm'} weight={'bold'}>{kg(cur)} → {kg(target)} kg</Text>
            <Meter value={advanced} max={Math.abs(target - start)} intent={'brand'} label={'Avance hacia el peso objetivo'}/>
            <Text size={'xxs'} color={'muted'}>Faltan {kg(Math.max(0, Math.abs(target - cur)))} kg · promedio semanal</Text>
        </Link>
    );
};

const SidebarFooter = () => {
    const {openMeal, openEvent} = useDiaryModals();
    const date = useCurrentDiaryDate();
    const user = useUserData();
    /* Sin dieta no hay comidas contra las que registrar: Hoy ofrece crear una. */
    const [diet] = useActiveDiet();
    return (
        <div className={'flex flex-col gap-[8px]'}>
            <GoalMini/>
            {diet && <>
                <Button intent={'brand'} fullWidth onClick={() => openMeal({date})}>Registrar comida</Button>
                <Button intent={'neutral'} variant={'outline'} fullWidth onClick={() => openEvent({date})}>Registrar evento</Button>
            </>}
            <div className={'flex items-center justify-between gap-[8px] pt-[4px]'}>
                <Text size={'xxs'} color={'subtle'} truncate>{user?.email || user?.name}</Text>
                <Link to={'/salir'}><Text size={'xxs'} intent={'brand'} weight={'semiBold'}>Salir</Text></Link>
            </div>
        </div>
    );
};

/**
 * El menú del diario. "Diario" es lo de todos los días (registrar y mirar cómo
 * vas), "Mi plan" es lo que se arma una vez y se ajusta de a poco, e
 * "Información" son guías de consulta que no dependen del plan.
 */
export const DiarioSidebar = ({children}: React.PropsWithChildren) => {
    const isLoggedIn = useLoggedIn();
    const isAuthenticationLoading = useIsAuthenticationLoading();

    const onAuthenticate = useCallback((token: string) => setAuthorizationHeader(token), []);
    useAuth0InitializeSession(onAuthenticate);

    const sections: SidebarNavSection[] = useMemo(() => !isLoggedIn ? [] : [
        {
            id: 'diario',
            title: 'Diario',
            items: [
                {id: 'hoy', to: '/hoy', label: 'Hoy', icon: fontAwesomeToIcon(faCalendarDay)},
                {id: 'progreso', to: '/progreso', label: 'Progreso', icon: fontAwesomeToIcon(faChartLine)},
            ],
        },
        {
            id: 'plan',
            title: 'Mi plan',
            items: [
                {id: 'dietas', to: '/dietas', label: 'Dietas', icon: fontAwesomeToIcon(faClipboardList)},
                {id: 'platos', to: '/platos', label: 'Platos', icon: fontAwesomeToIcon(faBowlFood)},
                {id: 'ingredientes', to: '/ingredientes', label: 'Ingredientes', icon: fontAwesomeToIcon(faCarrot)},
                {id: 'utensilios', to: '/utensilios', label: 'Utensilios', icon: fontAwesomeToIcon(faKitchenSet)},
            ],
        },
        {
            id: 'info',
            title: 'Información',
            items: [
                {id: 'verduras', to: '/informacion/verduras', label: 'Verduras', icon: fontAwesomeToIcon(faLeaf)},
            ],
        },
    ], [isLoggedIn]);

    const active = useActiveSidebarButton(sections.flatMap(section => section.items));

    return (
        <AppSidebar sections={sections}
                    active={active}
                    searchable={false}
                    brand={{name: 'Mi diario', logo: <DiarioLogo/>, to: '/hoy'}}
                    loadingAccount={isAuthenticationLoading}
                    signInTo={'/ingresar'}
                    signOutTo={'/salir'}
                    footer={isLoggedIn ? <SidebarFooter/> : undefined}>
            {children}
        </AppSidebar>
    );
};
