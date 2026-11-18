import {config as dotEnvConfig} from "dotenv";
import * as process from "process";

const configPath = () => {
    if (process.env.NODE_ENV) {
        return `.env.${(process.env.NODE_ENV || "development").trim()}.local`
    }
    return '.env';
}

dotEnvConfig({path: configPath()});

export const config = {
    env: (process.env.NODE_ENV || "development").trim(),
    port: process.env.PORT || 8091,
    /** Prefijo de la app y de la API; tiene que coincidir con la `base` de Vite. */
    basePath: '/food-diary',
    mongoUri: process.env.MONGO_URI,
    logPath: process.env.LOG_PATH,
    serpApiKey: process.env.SERPAPI_API_KEY,
    /** Orígenes de otros dominios que pueden llamar a la API (separados por coma). El cliente propio no lo necesita. */
    corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean),
    /** consus-storage: donde se guardan las fotos (el mismo servicio que stockear). */
    storageApi: {
        url: process.env.STORAGE_API_URL,
        apiKey: process.env.STORAGE_API_KEY,
    },
    openAi: {
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        imageModel: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2',
    },
    /** Los `sub` de Auth0 que pueden editar la información compartida, separados por coma. */
    adminUserIds: (process.env.ADMIN_USER_IDS || '').split(',').map(id => id.trim()).filter(Boolean),
    auth0: {
        domain: process.env.AUTH0_DOMAIN,
        clientId: process.env.AUTH0_CLIENT_ID,
        audience: process.env.AUTH0_AUDIENCE,
        customKey: process.env.AUTH0_CUSTOM_KEY,
    },
};
