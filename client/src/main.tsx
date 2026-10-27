import './index.css';
import App from './App';
import {history} from "./shared/history";
import {unstable_HistoryRouter as HistoryRouter} from "react-router-dom";
import {createRoot} from 'react-dom/client';
import {AuthProvider} from "./authentication/AuthProvider";
import {basePath} from "./core/config";

const root = createRoot(document.getElementById('root') as HTMLElement);

root.render(
    <HistoryRouter history={history as any} basename={basePath}>
        <AuthProvider>
            <App/>
        </AuthProvider>
    </HistoryRouter>
);
