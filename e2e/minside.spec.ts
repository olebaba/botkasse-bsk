import { expect, test } from '@playwright/test'
import { settTestRolle } from './hjelpere/auth.ts'
import { settOppApiMock } from './hjelpere/apiMock.ts'

test.describe('Min side', () => {
    test('gjest ser Gjestebruker, opprett bruker-seksjon og Lagre siden som app uten Logg ut', async ({
        page,
        context,
    }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/minside')

        await expect(page.getByRole('heading', { name: 'Gjestebruker' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Opprett bruker' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Lagre siden som app!' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Logg ut' })).toHaveCount(0)

        await page.getByRole('button', { name: 'Registrer deg her' }).click()
        await expect(page).toHaveURL(/\/signup$/)
    })

    test('innlogget bruker ser spillerinfo, kan endre, avbryte og lagre info samt ser Logg ut', async ({
        page,
        context,
    }) => {
        await settTestRolle(context, 'bruker')
        const api = await settOppApiMock(page)

        await page.goto('/minside')

        await expect(page.getByRole('heading', { name: 'Min side' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Din info' })).toBeVisible()
        await expect(page.locator('input[name="Draktnummer"]')).toHaveAttribute('placeholder', '7')
        await expect(page.locator('input[name="Navn"]')).toHaveAttribute('placeholder', 'Ola Nordmann')
        await expect(page.locator('input[name="Mobilnummer"]')).toHaveAttribute('placeholder', '91234567')
        await expect(page.getByRole('button', { name: 'Logg ut' })).toBeVisible()

        // Klikk Endre info og avbryt
        await page.getByRole('button', { name: 'Endre info' }).click()
        await expect(page.getByRole('button', { name: 'Lagre endringer' })).toBeVisible()
        await page.getByRole('button', { name: 'Avbryt' }).click()
        await expect(page.getByRole('button', { name: 'Endre info' })).toBeVisible()

        // Klikk Endre info og lagre
        await page.getByRole('button', { name: 'Endre info' }).click()
        await page.locator('input[name="Navn"]').fill('Ola Oppdatert')
        await page.locator('input[name="Mobilnummer"]').fill('99887766')
        await page.getByRole('button', { name: 'Lagre endringer' }).click()

        await expect(page.getByRole('button', { name: 'Endre info' })).toBeVisible()
        expect(api.oppdatertProfil).toEqual([
            { brukerId: 'e2e-bruker', navn: 'Ola Oppdatert', mobilnummer: '99887766' },
        ])
    })
})
