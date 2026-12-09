import { configDefaults, defineConfig } from 'vitest/config'
import path from 'path'

const BLOKKERT_DB_URL = 'postgresql://blokkert:blokkert@127.0.0.1:1/ingen_db_i_tester'

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        exclude: [...configDefaults.exclude, 'e2e/**'],
        env: {
            POSTGRES_URL: BLOKKERT_DB_URL,
            POSTGRES_PRISMA_URL: BLOKKERT_DB_URL,
            POSTGRES_URL_NO_SSL: BLOKKERT_DB_URL,
            POSTGRES_URL_NON_POOLING: BLOKKERT_DB_URL,
            DATABASE_URL: BLOKKERT_DB_URL,
            POSTGRES_HOST: '127.0.0.1',
            POSTGRES_USER: 'blokkert',
            POSTGRES_PASSWORD: 'blokkert',
            POSTGRES_DATABASE: 'ingen_db_i_tester',
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './'),
        },
    },
})
