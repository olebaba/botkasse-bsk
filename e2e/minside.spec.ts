import { expect, test } from '@playwright/test'
import { forventKnapp, forventKnappSkjult, forventOverskrift, klikkKnapp, lastSide } from './hjelpere/side.ts'

test.describe('Min side', () => {
    test('gjest ser Gjestebruker, opprett bruker-seksjon og Lagre siden som app uten Logg ut', async ({
        page,
        context,
    }) => {
        await lastSide(page, context, '/minside', 'gjest')

        await forventOverskrift(page, 'Gjestebruker')
        await forventOverskrift(page, 'Opprett bruker')
        await forventOverskrift(page, 'Lagre siden som app!')
        await forventKnappSkjult(page, 'Logg ut')

        await klikkKnapp(page, 'Registrer deg her')
        await expect(page).toHaveURL(/\/signup$/)
    })

    test('innlogget bruker ser spillerinfo, kan endre, avbryte og lagre info samt ser Logg ut', async ({
        page,
        context,
    }) => {
        const api = await lastSide(page, context, '/minside', 'bruker')

        await forventOverskrift(page, 'Min side')
        await forventOverskrift(page, 'Din info')
        await expect(page.locator('input[name="Draktnummer"]')).toHaveAttribute('placeholder', '7')
        await expect(page.locator('input[name="Navn"]')).toHaveAttribute('placeholder', 'Ola Nordmann')
        await expect(page.locator('input[name="Mobilnummer"]')).toHaveAttribute('placeholder', '91234567')
        await forventKnapp(page, 'Logg ut')

        // Klikk Endre info og avbryt
        await klikkKnapp(page, 'Endre info')
        await forventKnapp(page, 'Lagre endringer')
        await klikkKnapp(page, 'Avbryt')
        await forventKnapp(page, 'Endre info')

        // Klikk Endre info og lagre
        await klikkKnapp(page, 'Endre info')
        await page.locator('input[name="Navn"]').fill('Ola Oppdatert')
        await page.locator('input[name="Mobilnummer"]').fill('99887766')
        await klikkKnapp(page, 'Lagre endringer')

        await forventKnapp(page, 'Endre info')
        expect(api.oppdatertProfil).toEqual([
            { brukerId: 'e2e-bruker', navn: 'Ola Oppdatert', mobilnummer: '99887766' },
        ])
    })
})
