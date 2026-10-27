import {ErrorPage as ConsusErrorPage} from '@consus/react-ui';
import {useNavigate} from "react-router-dom";

export const ErrorPage = ({resetErrorBoundary}: any) => {
    const navigate = useNavigate();

    const onActionClick = () => {
        navigate('/hoy');
        resetErrorBoundary();
    }

    return (<div className={'p-[var(--consus-space-7)]'}>
        <ConsusErrorPage onClick={onActionClick}/>
    </div>)
};
