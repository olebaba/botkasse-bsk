import { expect, test } from '@playwright/test'
import { settTestRolle } from './hjelpere/auth.ts'
import { settOppApiMock } from './hjelpere/apiMock.ts'
import { GJELDENDE_SESONG } from './hjelpere/testdata.ts'

test.describe('Bøtesatser-siden', () => {
    test('viser bøtesatser, regelboks, kontaktinfo, statistikk og utgifter-modal', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/boter')

        await expect(page.getByRole('heading', { name: `Bøtesatser for ${GJELDENDE_SESONG}` })).toBeVisible()
        await expect(page.getByText('Beløpene dobles på kampdager')).toBeVisible()
        await expect(page.getByRole('heading', { name: 'For sent til trening' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Glemte drakt' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Mobil i garderoben' })).toBeVisible()

        // Ekspander forseelse for å se beskrivelse og statistikk
        await page.getByRole('heading', { name: 'Glemte drakt' }).click()
        await expect(page.getByText('Møte opp uten kampdrakt')).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Statistikk' })).toBeVisible()
        await expect(page.getByText('Ola Nordmann')).toBeVisible()

        // Åpne og lukk utgifter-modal
        await page.getByRole('button', { name: /Se hva botkassen er brukt til/ }).click()
        await expect(page.getByRole('heading', { name: 'Utgifter fra botkassen' })).toBeVisible()
        await expect(page.getByText('Pizza på lagfest')).toBeVisible()
        await page.getByRole('button', { name: 'Lukk' }).click()
        await expect(page.getByRole('heading', { name: 'Utgifter fra botkassen' })).toBeHidden()
    })
})
