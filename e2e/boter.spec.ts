import { test } from '@playwright/test'
import { forventOverskrift, forventOverskriftSkjult, forventTekst, klikkKnapp, lastSide } from './hjelpere/side.ts'
import { GJELDENDE_SESONG } from './hjelpere/testdata.ts'

test.describe('Bøtesatser-siden', () => {
    test('viser bøtesatser, regelboks, kontaktinfo, statistikk og utgifter-modal', async ({ page, context }) => {
        await lastSide(page, context, '/boter', 'gjest')

        await forventOverskrift(page, `Bøtesatser for ${GJELDENDE_SESONG}`)
        await forventTekst(page, 'Beløpene dobles på kampdager')
        await forventOverskrift(page, 'For sent til trening')
        await forventOverskrift(page, 'Glemte drakt')
        await forventOverskrift(page, 'Mobil i garderoben')

        // Ekspander forseelse for å se beskrivelse og statistikk
        await page.getByRole('heading', { name: 'Glemte drakt' }).click()
        await forventTekst(page, 'Møte opp uten kampdrakt')
        await forventOverskrift(page, 'Statistikk')
        await forventTekst(page, 'Ola Nordmann')

        // Åpne og lukk utgifter-modal
        await klikkKnapp(page, /Se hva botkassen er brukt til/)
        await forventOverskrift(page, 'Utgifter fra botkassen')
        await forventTekst(page, 'Pizza på lagfest')
        await klikkKnapp(page, 'Lukk')
        await forventOverskriftSkjult(page, 'Utgifter fra botkassen')
    })
})
