import * as process from "process";

process.env.NODE_ENV = 'jest';
process.env.PORT = "0";
process.env.AUTH0_DOMAIN = "test.auth0.local";
process.env.AUTH0_AUDIENCE = "https://test.api";
process.env.AUTH0_CUSTOM_KEY = "https://diario.local";
