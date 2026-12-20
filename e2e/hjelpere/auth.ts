import type { BrowserContext } from '@playwright/test'

export type TestRolle = 'gjest' | 'bruker' | 'admin'

export const E2E_GJESTEKODE = 'e2e-gjestekode'

export const settTestRolle = async (context: BrowserContext, rolle: TestRolle) => {
    await context.addCookies([
        {
            name: 'e2e_rolle',
            value: rolle,
            url: 'http://localhost:3100',
        },
    ])
}

export const fjernTestRolle = async (context: BrowserContext) => {
    await context.clearCookies()
}
