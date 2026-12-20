import { expect, test, type Page } from '@playwright/test'
import {
    forventKnapp,
    forventOverskrift,
    forventOverskriftSkjult,
    forventTekst,
    klikkKnapp,
    klikkLenke,
    lastSide,
} from './hjelpere/side.ts'
import { E2E_GJESTEKODE } from './hjelpere/auth.ts'
import { FORVENTET_LAGKASSE } from './hjelpere/testdata.ts'

const finnSynligNavLenke = async (page: Page, tekst: string) => {
    const mobilNav = page.locator('nav[aria-label="Mobilnavigasjon"]')
    if (await mobilNav.isVisible()) {
        return mobilNav.getByRole('link', { name: tekst })
    }
    return page.locator('nav[aria-label="Toppmeny"]').getByRole('link', { name: tekst }).first()
}

test.describe('Tilgangskontroll og navigasjon', () => {
    test('uinnlogget bruker ser GjesteTilgangModal på forsiden', async ({ page, context }) => {
        await lastSide(page, context, '/')

        await forventOverskrift(page, 'Siden er ikke åpen for alle')
        await expect(page.getByPlaceholder('Kode')).toBeVisible()
        await forventKnapp(page, 'Send inn')
    })

    test('innsending av gjestekode laster bøter og lagkasse uten reload', async ({ page, context }) => {
        await lastSide(page, context, '/')

        await forventOverskrift(page, 'Siden er ikke åpen for alle')
        await page.getByPlaceholder('Kode').fill('feilkode')
        await klikkKnapp(page, 'Send inn')
        await forventTekst(page, 'Feil kode oppgitt.')

        await page.getByPlaceholder('Kode').fill(E2E_GJESTEKODE)
        await klikkKnapp(page, 'Send inn')

        await forventOverskriftSkjult(page, 'Siden er ikke åpen for alle')
        await forventOverskrift(page, 'Kari Hansen')
        await forventOverskrift(page, 'Ola Nordmann')
        await expect(page.getByRole('paragraph').filter({ hasText: `${FORVENTET_LAGKASSE} kr` })).toBeVisible()
    })

    for (const beskyttetRute of ['/boter', '/minside', '/boter/sjef']) {
        test(`uinnlogget bruker redirectes fra ${beskyttetRute} til /login`, async ({ page, context }) => {
            await lastSide(page, context, beskyttetRute)

            await expect(page).toHaveURL(/\/login$/)
            await forventOverskrift(page, 'Logg inn')
        })
    }

    test('/login og /signup rendres med skjema og lenker mellom hverandre', async ({ page, context }) => {
        await lastSide(page, context, '/login')

        await forventOverskrift(page, 'Logg inn')
        await expect(page.getByLabel('Mobilnummer')).toBeVisible()
        await expect(page.getByLabel('Passord')).toBeVisible()

        await klikkLenke(page, 'Registrere deg? Trykk her')
        await expect(page).toHaveURL(/\/signup$/)
        await forventOverskrift(page, 'Registrer ny bruker')

        await klikkLenke(page, 'Vil du logge inn? Trykk her')
        await expect(page).toHaveURL(/\/login$/)
    })

    for (const rolle of ['bruker', 'gjest'] as const) {
        test(`${rolle} redirectes fra /boter/sjef til / og ser ikke Botsjef i Navbar`, async ({ page, context }) => {
            await lastSide(page, context, '/boter/sjef', rolle)

            await expect(page).toHaveURL(/\/$/)
            const botsjefLenke = await finnSynligNavLenke(page, 'Botsjef 🔐')
            await expect(botsjefLenke).toHaveCount(0)
        })
    }

    test('admin ser Botsjef i Navbar og kan åpne /boter/sjef', async ({ page, context }) => {
        await lastSide(page, context, '/', 'admin')

        const botsjefLenke = await finnSynligNavLenke(page, 'Botsjef 🔐')
        await expect(botsjefLenke).toBeVisible()

        await botsjefLenke.click()
        await expect(page).toHaveURL(/\/boter\/sjef$/)
        await forventOverskrift(page, 'Legg til bot for spillere')
    })
})
