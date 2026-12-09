import { expect, type BrowserContext, type Page } from '@playwright/test'
import { fjernTestRolle, settTestRolle, type TestRolle } from './auth.ts'
import { settOppApiMock, type ApiMockKontroller, type ApiMockValg } from './apiMock.ts'

type EksaktValg = { exact?: boolean }

export const lastSide = async (
    page: Page,
    context: BrowserContext,
    sti: string,
    rolle?: TestRolle,
    apiValg?: ApiMockValg,
): Promise<ApiMockKontroller> => {
    if (rolle) {
        await settTestRolle(context, rolle)
    } else {
        await fjernTestRolle(context)
    }
    const api = await settOppApiMock(page, apiValg)
    await page.goto(sti)
    return api
}

export const forventOverskrift = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await expect(page.getByRole('heading', { name: navn, ...valg })).toBeVisible()
}

export const forventOverskriftSkjult = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await expect(page.getByRole('heading', { name: navn, ...valg })).toBeHidden()
}

export const forventTekst = async (page: Page, tekst: string | RegExp, valg?: EksaktValg) => {
    await expect(page.getByText(tekst, valg)).toBeVisible()
}

export const forventKnapp = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await expect(page.getByRole('button', { name: navn, ...valg })).toBeVisible()
}

export const forventKnappSkjult = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await expect(page.getByRole('button', { name: navn, ...valg })).toBeHidden()
}

export const klikkKnapp = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await page.getByRole('button', { name: navn, ...valg }).click()
}

export const klikkLenke = async (page: Page, navn: string | RegExp, valg?: EksaktValg) => {
    await page.getByRole('link', { name: navn, ...valg }).click()
}
