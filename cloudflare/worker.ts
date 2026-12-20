import { Container, getContainer } from '@cloudflare/containers';

export interface Env {
    FASHION_OS_CONTAINER: DurableObjectNamespace<FashionOsContainer>;
    APP_NAME: string;
    APP_ENV: string;
    APP_DEBUG: string;
    APP_URL: string;
    APP_KEY: string;
    DB_CONNECTION: string;
    DATABASE_URL: string;
    SESSION_DRIVER: string;
    SESSION_SECURE_COOKIE: string;
    CACHE_STORE: string;
    QUEUE_CONNECTION: string;
    LOG_CHANNEL: string;
    SEED_DEMO_ON_DEPLOY: string;
}

export class FashionOsContainer extends Container<Env> {
    defaultPort = 8080;
    sleepAfter = '10m';

    envVars = {
        PORT: '8080',
        APP_NAME: this.env.APP_NAME,
        APP_ENV: this.env.APP_ENV,
        APP_DEBUG: this.env.APP_DEBUG,
        APP_URL: this.env.APP_URL,
        APP_KEY: this.env.APP_KEY,
        DB_CONNECTION: this.env.DB_CONNECTION,
        DATABASE_URL: this.env.DATABASE_URL,
        SESSION_DRIVER: this.env.SESSION_DRIVER,
        SESSION_SECURE_COOKIE: this.env.SESSION_SECURE_COOKIE,
        CACHE_STORE: this.env.CACHE_STORE,
        QUEUE_CONNECTION: this.env.QUEUE_CONNECTION,
        LOG_CHANNEL: this.env.LOG_CHANNEL,
        SEED_DEMO_ON_DEPLOY: this.env.SEED_DEMO_ON_DEPLOY,
    };
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const container = getContainer(env.FASHION_OS_CONTAINER, 'primary');
        return container.fetch(request);
    },
};
