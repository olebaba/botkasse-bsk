import { expect, test } from '@playwright/test'
import { forventOverskrift, forventTekst, klikkKnapp, lastSide } from './hjelpere/side.ts'

test.describe('Botsjef-flyter', () => {
    test('legger til bot for flere spillere og dobler beløp på kampdag', async ({ page, context }) => {
        const api = await lastSide(page, context, '/boter/sjef', 'admin')
        await forventOverskrift(page, 'Legg til bot for spillere')

        const spillerInput = page.getByPlaceholder('Søk og legg til spiller...')
        await spillerInput.click()
        await page.getByText('Ola Nordmann').first().click()

        await spillerInput.click()
        await page.getByText('Kari Hansen').first().click()
        await forventTekst(page, 'Velg spillere (2 valgt)')

        await page.getByRole('radio', { name: /Glemte drakt/ }).click()
        await expect(page.locator('#beløp')).toHaveValue('100.0')

        await page.locator('#kampdag').check()
        await expect(page.locator('#beløp')).toHaveValue('200.0')

        await page.locator('#kommentar').fill('Glemte drakt på kamp')
        await klikkKnapp(page, 'Legg til 2 bøter')

        await forventTekst(page, '2 bøter lagt til!')
        expect(api.opprettedeBoter).toHaveLength(2)
        expect(api.opprettedeBoter.every((b) => b.beløp === 200 && b.forseelsesId === '2')).toBe(true)
    })

    test('sorterer mest brukte forseelser øverst, støtter søk og viser alle ved behov', async ({ page, context }) => {
        const mangeForseelser = [
            {
                id: '10',
                navn: '📱 Mobil i garderoben',
                beløp: 75,
                beskrivelse: 'Telefon ringer',
                oppdatert: '2025-09-01',
                antallBoter: 1,
            },
            {
                id: '11',
                navn: '👕 Glemte drakt',
                beløp: 100,
                beskrivelse: 'Uten kampdrakt',
                oppdatert: '2025-09-02',
                antallBoter: 14,
            },
            {
                id: '12',
                navn: '⏰ For sent til trening',
                beløp: 50,
                beskrivelse: 'Komme for sent',
                oppdatert: '2025-09-03',
                antallBoter: 8,
            },
            {
                id: '13',
                navn: '🏑 Glemte kølle',
                beløp: 150,
                beskrivelse: 'Måtte låne kølle',
                oppdatert: '2025-09-04',
                antallBoter: 4,
            },
            {
                id: '14',
                navn: '🧦 Feil sokker',
                beløp: 50,
                beskrivelse: 'Ikke klubbsokker',
                oppdatert: '2025-09-05',
                antallBoter: 3,
            },
            {
                id: '15',
                navn: '🍺 Åpen drikke i garderoben',
                beløp: 200,
                beskrivelse: 'Sjelden forseelse',
                oppdatert: '2025-09-06',
                antallBoter: 0,
            },
        ]

        await lastSide(page, context, '/boter/sjef', 'admin', { forseelser: mangeForseelser })

        const valg = page.getByRole('radio')
        await expect(valg).toHaveCount(5)
        await expect(valg.nth(0)).toContainText('Glemte drakt')
        await expect(valg.nth(0)).toContainText('14 gitt')
        await expect(valg.nth(1)).toContainText('For sent til trening')
        await expect(valg.nth(2)).toContainText('Glemte kølle')

        // Søk finner forseelse som er utenfor topp 5
        const sok = page.getByLabel('Søk etter forseelse')
        await sok.fill('Åpen drikke')
        await expect(valg).toHaveCount(1)
        await expect(valg.first()).toContainText('Åpen drikke i garderoben')

        // Tøm søk og utvid til alle forseelser
        await page.getByRole('button', { name: 'Tøm søk' }).click()
        await expect(valg).toHaveCount(5)
        await klikkKnapp(page, 'Vis alle forseelser (6)')
        await expect(valg).toHaveCount(6)
    })

    test('legger til ny spiller uten reload og håndterer duplikat draktnummer (409)', async ({ page, context }) => {
        await lastSide(page, context, '/boter/sjef', 'admin')

        // Legg til ny spiller
        await page.locator('#nytt-draktnummer').fill('44')
        await page.locator('#ny-spiller-navn').fill('Per Ny')
        await klikkKnapp(page, 'Legg til spiller')

        await forventTekst(page, 'Per Ny (#44) er lagt til!')

        // Verifiser at spilleren dukker opp i administrer-comboboxen uten reload
        const adminCombobox = page.getByPlaceholder('Søk etter spiller å redigere...')
        await adminCombobox.fill('Per Ny')
        await expect(page.getByRole('listitem').filter({ hasText: 'Per Ny' })).toBeVisible()

        // Duplikat draktnummer gir feilmelding
        await page.locator('#nytt-draktnummer').fill('7')
        await page.locator('#ny-spiller-navn').fill('Duplikat Spiller')
        await klikkKnapp(page, 'Legg til spiller')

        await forventTekst(page, 'Draktnummeret er allerede i bruk.')
    })

    test('oppdaterer og sletter spiller via Administrer spillere', async ({ page, context }) => {
        await lastSide(page, context, '/boter/sjef', 'admin')

        const adminCombobox = page.getByPlaceholder('Søk etter spiller å redigere...')
        await adminCombobox.click()
        await page.getByText('Anders Berg').last().click()

        await page.locator('#rediger-spiller-navn').fill('Anders Berg-Oppdatert')
        await page.locator('#rediger-draktnummer').fill('23')
        await page.locator('#vis-spiller').uncheck()
        await klikkKnapp(page, 'Lagre endringer')

        await forventTekst(page, 'Anders Berg-Oppdatert har nå draktnummer #23. Alle bøter er flyttet.')

        // Slett spilleren via bekreftelsesmodal
        await klikkKnapp(page, 'Slett spiller')
        await forventOverskrift(page, 'Slett spiller')
        await klikkKnapp(page, 'Slett', { exact: true })

        await forventTekst(page, 'Anders Berg-Oppdatert er slettet.')
    })

    test('markerer bot som betalt, redigerer og sletter bot direkte fra forsiden', async ({ page, context }) => {
        await lastSide(page, context, '/', 'admin')

        // Ekspander Ola Nordmann (har ubetalt bot 101 på 150 kr med kommentar 'Rakk ikke bussen')
        await klikkKnapp(page, /Ola Nordmann/)
        await forventTekst(page, 'Rakk ikke bussen')

        // Rediger boten
        await page.getByRole('button', { name: 'Rediger' }).first().click()
        await forventOverskrift(page, 'Rediger bot')
        await page.locator('#rediger-bot-belop').fill('250')
        await page.locator('#rediger-bot-kommentar').fill('Oppdatert kommentar')
        await klikkKnapp(page, 'Lagre', { exact: true })

        await forventTekst(page, 'Boten er oppdatert')
        await expect(page.getByRole('button', { name: /Ola Nordmann/ })).toContainText('250 kr')
        await expect(page.getByText('250 kr', { exact: true }).last()).toBeVisible()
        await forventTekst(page, 'Oppdatert kommentar')

        // Marker boten som betalt
        await page.getByRole('button', { name: 'Sett betalt' }).first().click()
        await forventTekst(page, 'Markerte bot som betalt')
        await forventTekst(page, 'Vis betalte bøter (2)')

        // Åpne betalte bøter og slett boten
        await klikkKnapp(page, 'Vis betalte bøter (2)')
        await page.getByRole('button', { name: 'Rediger' }).first().click()
        await klikkKnapp(page, 'Slett bot')
        await klikkKnapp(page, 'Bekreft sletting')

        await forventTekst(page, 'Boten er slettet')
    })
})
