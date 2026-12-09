import { expect, test } from '@playwright/test'
import { settTestRolle } from './hjelpere/auth.ts'
import { settOppApiMock } from './hjelpere/apiMock.ts'
import { FORVENTET_LAGKASSE, GJELDENDE_SESONG } from './hjelpere/testdata.ts'

test.describe('Forsiden', () => {
    test('viser lagkassen og åpner og lukker utgifter-modalen', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/')

        await expect(page.getByText('Lagkassen')).toBeVisible()
        await expect(page.getByText(`${FORVENTET_LAGKASSE} kr`)).toBeVisible()

        await page.getByRole('button', { name: 'Se utgifter' }).click()
        await expect(page.getByRole('heading', { name: 'Utgifter fra botkassen' })).toBeVisible()
        await expect(page.getByText('Pizza på lagfest')).toBeVisible()
        await expect(page.getByText('Drikke til julebord')).toBeVisible()
        await expect(page.getByText('Totalt brukt')).toBeVisible()
        await expect(page.getByText('500 kr')).toBeVisible()

        await page.getByRole('button', { name: 'Lukk' }).click()
        await expect(page.getByRole('heading', { name: 'Utgifter fra botkassen' })).toBeHidden()
    })

    test('filtrerer mellom gjeldende sesong og alle sesonger inkl. skjult spiller', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/')

        await expect(page.getByRole('button', { name: `Gjeldende sesong ${GJELDENDE_SESONG}` })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Ola Nordmann' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Kari Hansen' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Anders Berg' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Skjult Spiller' })).toHaveCount(0)

        await page.getByRole('button', { name: 'Alle sesonger' }).click()
        await expect(page.getByRole('heading', { name: 'Skjult Spiller' })).toBeVisible()

        await page.getByRole('button', { name: `Gjeldende sesong ${GJELDENDE_SESONG}` }).click()
        await expect(page.getByRole('heading', { name: 'Skjult Spiller' })).toHaveCount(0)
    })

    test('bytter sortering og snur sorteringsretning', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/')
        await expect(page.getByRole('heading', { name: 'Kari Hansen' })).toBeVisible()

        const spillernavn = () => page.locator('h3').allTextContents()

        // Standard: total sum synkende (Kari 700, Ola 350, Anders 50)
        expect(await spillernavn()).toEqual(['Kari Hansen', 'Ola Nordmann', 'Anders Berg'])

        // Alfabetisk (stigende): Anders, Kari, Ola
        await page.locator('#sortering').selectOption('alfabetisk')
        expect(await spillernavn()).toEqual(['Anders Berg', 'Kari Hansen', 'Ola Nordmann'])

        // Snu retning til synkende: Ola, Kari, Anders
        await page.getByRole('button', { name: '↑' }).click()
        await expect(page.getByRole('button', { name: '↓' })).toBeVisible()
        expect(await spillernavn()).toEqual(['Ola Nordmann', 'Kari Hansen', 'Anders Berg'])

        // Beløp som må betales (synkende): Ola (150) først
        await page.locator('#sortering').selectOption('sumMaaBetales')
        expect((await spillernavn())[0]).toBe('Ola Nordmann')

        // Nye bøter denne måneden (synkende): Kari (400) først
        await page.locator('#sortering').selectOption('sumNyeBoter')
        expect((await spillernavn())[0]).toBe('Kari Hansen')

        // Antall bøter (synkende): Anders (1) sist
        await page.locator('#sortering').selectOption('antall')
        expect((await spillernavn())[2]).toBe('Anders Berg')
    })

    test('ekspanderer spillerkort, viser bøter, sesongfilter og åpner Vipps-dialog', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/')

        const olaHeader = page.getByRole('button', { name: /Ola Nordmann/ })
        await olaHeader.click()

        await expect(page.getByText('Rakk ikke bussen')).toBeVisible()
        await expect(page.getByText('Vis betalte bøter (1)')).toBeVisible()
        await expect(page.locator('#sesong-7')).toBeVisible()

        await page.locator('#sesong-7').selectOption('alle')
        await expect(page.getByText('Statistikk for alle sesonger')).toBeVisible()

        await page.getByRole('button', { name: 'Betal bøter i Vipps' }).click()
        await expect(page.getByRole('heading', { name: 'Betal bøter i vipps' })).toBeVisible()
        await expect(page.getByText('150 kr', { exact: true }).last()).toBeVisible()

        await page.getByRole('button', { name: 'Avbryt' }).click()
        await expect(page.getByRole('heading', { name: 'Betal bøter i vipps' })).toBeHidden()
    })

    test('innlogget bruker ser egen spiller prioritert øverst', async ({ page, context }) => {
        await settTestRolle(context, 'bruker')
        await settOppApiMock(page)

        await page.goto('/')
        await expect(page.getByLabel('Din spiller').first()).toBeVisible()

        // Første h3 på siden er prioritert spiller (Ola Nordmann, spiller_id=7)
        await expect(page.locator('h3').first()).toHaveText('Ola Nordmann')
    })

    test('gjest kan stjernemerke favorittspiller og beholde den øverst etter reload', async ({ page, context }) => {
        await settTestRolle(context, 'gjest')
        await settOppApiMock(page)

        await page.goto('/')
        await expect(page.getByRole('heading', { name: 'Anders Berg' })).toBeVisible()

        const andersKort = page.getByRole('button', { name: /Anders Berg/ })
        await andersKort.getByRole('button', { name: 'Legg til som favoritt' }).click()

        await expect(page.locator('h3').first()).toHaveText('Anders Berg')

        await page.reload()
        await expect(page.locator('h3').first()).toHaveText('Anders Berg')
    })
})
