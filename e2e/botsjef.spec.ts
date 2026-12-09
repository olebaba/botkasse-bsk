import { expect, test } from '@playwright/test'
import { settTestRolle } from './hjelpere/auth.ts'
import { settOppApiMock } from './hjelpere/apiMock.ts'

test.describe('Botsjef-flyter', () => {
    test('legger til bot for flere spillere og dobler beløp på kampdag', async ({ page, context }) => {
        await settTestRolle(context, 'admin')
        const api = await settOppApiMock(page)

        await page.goto('/boter/sjef')
        await expect(page.getByRole('heading', { name: 'Legg til bot for spillere' })).toBeVisible()

        const spillerInput = page.getByPlaceholder('Søk og legg til spiller...')
        await spillerInput.click()
        await page.getByText('Ola Nordmann').first().click()

        await spillerInput.click()
        await page.getByText('Kari Hansen').first().click()
        await expect(page.getByText('Velg spillere (2 valgt)')).toBeVisible()

        await page.locator('#forseelse').selectOption('2')
        await expect(page.locator('#beløp')).toHaveValue('100.0')

        await page.locator('#kampdag').check()
        await expect(page.locator('#beløp')).toHaveValue('200.0')

        await page.locator('#kommentar').fill('Glemte drakt på kamp')
        await page.getByRole('button', { name: 'Legg til 2 bøter' }).click()

        await expect(page.getByText('2 bøter lagt til!')).toBeVisible()
        expect(api.opprettedeBoter).toHaveLength(2)
        expect(api.opprettedeBoter.every((b) => b.beløp === 200 && b.forseelsesId === '2')).toBe(true)
    })

    test('legger til ny spiller uten reload og håndterer duplikat draktnummer (409)', async ({ page, context }) => {
        await settTestRolle(context, 'admin')
        await settOppApiMock(page)

        await page.goto('/boter/sjef')

        // Legg til ny spiller
        await page.locator('#nytt-draktnummer').fill('44')
        await page.locator('#ny-spiller-navn').fill('Per Ny')
        await page.getByRole('button', { name: 'Legg til spiller' }).click()

        await expect(page.getByText('Per Ny (#44) er lagt til!')).toBeVisible()

        // Verifiser at spilleren dukker opp i administrer-comboboxen uten reload
        const adminCombobox = page.getByPlaceholder('Søk etter spiller å redigere...')
        await adminCombobox.fill('Per Ny')
        await expect(page.getByRole('listitem').filter({ hasText: 'Per Ny' })).toBeVisible()

        // Duplikat draktnummer gir feilmelding
        await page.locator('#nytt-draktnummer').fill('7')
        await page.locator('#ny-spiller-navn').fill('Duplikat Spiller')
        await page.getByRole('button', { name: 'Legg til spiller' }).click()

        await expect(page.getByText('Draktnummeret er allerede i bruk.')).toBeVisible()
    })

    test('oppdaterer og sletter spiller via Administrer spillere', async ({ page, context }) => {
        await settTestRolle(context, 'admin')
        await settOppApiMock(page)

        await page.goto('/boter/sjef')

        const adminCombobox = page.getByPlaceholder('Søk etter spiller å redigere...')
        await adminCombobox.click()
        await page.getByText('Anders Berg').last().click()

        await page.locator('#rediger-spiller-navn').fill('Anders Berg-Oppdatert')
        await page.locator('#rediger-draktnummer').fill('23')
        await page.locator('#vis-spiller').uncheck()
        await page.getByRole('button', { name: 'Lagre endringer' }).click()

        await expect(
            page.getByText('Anders Berg-Oppdatert har nå draktnummer #23. Alle bøter er flyttet.'),
        ).toBeVisible()

        // Slett spilleren via bekreftelsesmodal
        await page.getByRole('button', { name: 'Slett spiller' }).click()
        await expect(page.getByRole('heading', { name: 'Slett spiller' })).toBeVisible()
        await page.getByRole('button', { name: 'Slett', exact: true }).click()

        await expect(page.getByText('Anders Berg-Oppdatert er slettet.')).toBeVisible()
    })

    test('markerer bot som betalt direkte fra forsiden', async ({ page, context }) => {
        await settTestRolle(context, 'admin')
        await settOppApiMock(page)

        await page.goto('/')

        // Ekspander Ola Nordmann (har ubetalt bot 101 på 150 kr med kommentar 'Rakk ikke bussen')
        const olaHeader = page.getByRole('button', { name: /Ola Nordmann/ })
        await olaHeader.click()
        await expect(page.getByText('Rakk ikke bussen')).toBeVisible()

        // Marker boten som betalt
        await page.getByRole('button', { name: 'Sett betalt' }).first().click()
        await expect(page.getByText('Markerte bot som betalt')).toBeVisible()
        await expect(page.getByText('Vis betalte bøter (2)')).toBeVisible()
    })
})
