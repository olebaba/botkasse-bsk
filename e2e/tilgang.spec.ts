import { expect, test, type Page } from '@playwright/test'
import { fjernTestRolle, settTestRolle } from './hjelpere/auth.ts'
import { settOppApiMock } from './hjelpere/apiMock.ts'

const finnSynligNavLenke = async (page: Page, tekst: string) => {
    const burger = page.locator('nav button').first()
    if (await burger.isVisible()) {
        await burger.click()
        return page.locator('#navbar-mobile').getByRole('link', { name: tekst })
    }
    return page.locator('nav').getByRole('link', { name: tekst }).first()
}

test.describe('Tilgangskontroll og navigasjon', () => {
    test('uinnlogget bruker ser GjesteTilgangModal på forsiden', async ({ page, context }) => {
        await fjernTestRolle(context)
        await settOppApiMock(page)

        await page.goto('/')

        await expect(page.getByRole('heading', { name: 'Siden er ikke åpen for alle' })).toBeVisible()
        await expect(page.getByPlaceholder('Kode')).toBeVisible()
        await expect(page.getByRole('button', { name: 'Send inn' })).toBeVisible()
    })

    for (const beskyttetRute of ['/boter', '/minside', '/boter/sjef']) {
        test(`uinnlogget bruker redirectes fra ${beskyttetRute} til /login`, async ({ page, context }) => {
            await fjernTestRolle(context)
            await settOppApiMock(page)

            await page.goto(beskyttetRute)

            await expect(page).toHaveURL(/\/login$/)
            await expect(page.getByRole('heading', { name: 'Logg inn' })).toBeVisible()
        })
    }

    test('/login og /signup rendres med skjema og lenker mellom hverandre', async ({ page, context }) => {
        await fjernTestRolle(context)

        await page.goto('/login')
        await expect(page.getByRole('heading', { name: 'Logg inn' })).toBeVisible()
        await expect(page.getByLabel('Mobilnummer')).toBeVisible()
        await expect(page.getByLabel('Passord')).toBeVisible()

        await page.getByRole('link', { name: 'Registrere deg? Trykk her' }).click()
        await expect(page).toHaveURL(/\/signup$/)
        await expect(page.getByRole('heading', { name: 'Registrer ny bruker' })).toBeVisible()

        await page.getByRole('link', { name: 'Vil du logge inn? Trykk her' }).click()
        await expect(page).toHaveURL(/\/login$/)
    })

    for (const rolle of ['bruker', 'gjest'] as const) {
        test(`${rolle} redirectes fra /boter/sjef til / og ser ikke Botsjef i Navbar`, async ({ page, context }) => {
            await settTestRolle(context, rolle)
            await settOppApiMock(page)

            await page.goto('/boter/sjef')

            await expect(page).toHaveURL(/\/$/)
            const botsjefLenke = await finnSynligNavLenke(page, 'Botsjef 🔐')
            await expect(botsjefLenke).toHaveCount(0)
        })
    }

    test('admin ser Botsjef i Navbar og kan åpne /boter/sjef', async ({ page, context }) => {
        await settTestRolle(context, 'admin')
        await settOppApiMock(page)

        await page.goto('/')
        const botsjefLenke = await finnSynligNavLenke(page, 'Botsjef 🔐')
        await expect(botsjefLenke).toBeVisible()

        await botsjefLenke.click()
        await expect(page).toHaveURL(/\/boter\/sjef$/)
        await expect(page.getByRole('heading', { name: 'Legg til bot for spillere' })).toBeVisible()
    })
})
