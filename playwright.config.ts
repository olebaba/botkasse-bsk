import { defineConfig, devices } from '@playwright/test'

const E2E_PORT = 3100
const E2E_BASE_URL = `http://localhost:${E2E_PORT}`
const BLOKKERT_DB_URL = 'postgresql://blokkert:blokkert@127.0.0.1:1/ingen_db_i_e2e'

export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    workers: process.env.CI ? 2 : 4,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: [['html', { open: 'never' }]],
    use: {
        baseURL: E2E_BASE_URL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: 'mobil',
            use: { ...devices['Pixel 5'] },
        },
    ],
    webServer: {
        command: process.env.CI ? 'bun run start' : 'bun run dev',
        url: E2E_BASE_URL,
        reuseExistingServer: false,
        env: {
            ...process.env,
            PORT: String(E2E_PORT),
            PLAYWRIGHT_TEST_AUTH: 'true',
            // Overstyr DB-variabler så Next.js ikke laster prod-DB fra .env.local under E2E
            POSTGRES_URL: BLOKKERT_DB_URL,
            POSTGRES_PRISMA_URL: BLOKKERT_DB_URL,
            POSTGRES_URL_NO_SSL: BLOKKERT_DB_URL,
            POSTGRES_URL_NON_POOLING: BLOKKERT_DB_URL,
            DATABASE_URL: BLOKKERT_DB_URL,
            POSTGRES_HOST: '127.0.0.1',
            POSTGRES_USER: 'blokkert',
            POSTGRES_PASSWORD: 'blokkert',
            POSTGRES_DATABASE: 'ingen_db_i_e2e',
        },
    },
})
