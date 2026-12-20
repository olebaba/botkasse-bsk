import { expect, test } from '@playwright/test'
import {
    forventKnapp,
    forventKnappSkjult,
    forventOverskrift,
    forventOverskriftSkjult,
    forventTekst,
    klikkKnapp,
    lastSide,
} from './hjelpere/side.ts'
import { FORVENTET_LAGKASSE, GJELDENDE_SESONG } from './hjelpere/testdata.ts'

test.describe('Forsiden', () => {
    test('viser lagkassen og åpner og lukker utgifter-modalen', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')

        await forventTekst(page, 'Lagkassen')
        await expect(page.getByRole('paragraph').filter({ hasText: `${FORVENTET_LAGKASSE} kr` })).toBeVisible()

        await klikkKnapp(page, 'Se utgifter')
        await forventOverskrift(page, 'Utgifter fra botkassen')
        await forventTekst(page, 'Pizza på lagfest')
        await forventTekst(page, 'Drikke til julebord')
        await forventTekst(page, 'Totalt brukt')
        await forventTekst(page, '500 kr')

        await klikkKnapp(page, 'Lukk')
        await forventOverskriftSkjult(page, 'Utgifter fra botkassen')
    })

    test('hindrer scrolling av bakgrunnen mens bottom sheet er åpen og gjenoppretter scroll-posisjon', async ({
        page,
        context,
    }) => {
        await lastSide(page, context, '/', 'gjest')
        await forventOverskrift(page, 'Kari Hansen')

        await page.evaluate(() => window.scrollTo(0, 120))
        const scrollForApning = await page.evaluate(() => window.scrollY)
        expect(scrollForApning).toBeGreaterThan(0)

        await klikkKnapp(page, 'Se utgifter')
        await forventOverskrift(page, 'Utgifter fra botkassen')

        const stilNarApen = await page.evaluate(() => ({
            htmlOverflow: document.documentElement.style.overflow,
            bodyOverflow: document.body.style.overflow,
            bodyPosition: document.body.style.position,
        }))
        expect(stilNarApen).toEqual({
            htmlOverflow: 'hidden',
            bodyOverflow: 'hidden',
            bodyPosition: 'fixed',
        })

        await page.mouse.wheel(0, 400)
        expect(await page.evaluate(() => window.scrollY)).toBe(0)

        await klikkKnapp(page, 'Lukk')
        await forventOverskriftSkjult(page, 'Utgifter fra botkassen')

        const tilstandEtterLukking = await page.evaluate(() => ({
            htmlOverflow: document.documentElement.style.overflow,
            bodyOverflow: document.body.style.overflow,
            bodyPosition: document.body.style.position,
            scrollY: window.scrollY,
        }))
        expect(tilstandEtterLukking).toEqual({
            htmlOverflow: '',
            bodyOverflow: '',
            bodyPosition: '',
            scrollY: scrollForApning,
        })
    })

    test('filtrerer mellom gjeldende sesong og alle sesonger inkl. skjult spiller', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')

        await forventKnapp(page, `Gjeldende sesong ${GJELDENDE_SESONG}`)
        await forventOverskrift(page, 'Ola Nordmann')
        await forventOverskrift(page, 'Kari Hansen')
        await forventOverskrift(page, 'Anders Berg')
        await forventOverskriftSkjult(page, 'Skjult Spiller')

        await klikkKnapp(page, 'Alle sesonger')
        await forventOverskrift(page, 'Skjult Spiller')

        await klikkKnapp(page, `Gjeldende sesong ${GJELDENDE_SESONG}`)
        await forventOverskriftSkjult(page, 'Skjult Spiller')
    })

    test('bytter sortering og snur sorteringsretning', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')
        await forventOverskrift(page, 'Kari Hansen')

        const spillernavn = page.locator('h3')

        // Standard: total sum synkende (Kari 700, Ola 350, Anders 50)
        await expect(spillernavn).toHaveText(['Kari Hansen', 'Ola Nordmann', 'Anders Berg'])

        // Alfabetisk (stigende): Anders, Kari, Ola
        await page.locator('#sortering').selectOption('alfabetisk')
        await expect(spillernavn).toHaveText(['Anders Berg', 'Kari Hansen', 'Ola Nordmann'])

        // Snu retning til synkende: Ola, Kari, Anders
        await klikkKnapp(page, '↑')
        await forventKnapp(page, '↓')
        await expect(spillernavn).toHaveText(['Ola Nordmann', 'Kari Hansen', 'Anders Berg'])

        // Beløp som må betales (synkende): Ola (150) først
        await page.locator('#sortering').selectOption('sumMaaBetales')
        await expect(spillernavn.first()).toHaveText('Ola Nordmann')

        // Nye bøter denne måneden (synkende): Kari (400) først
        await page.locator('#sortering').selectOption('sumNyeBoter')
        await expect(spillernavn.first()).toHaveText('Kari Hansen')

        // Antall bøter (synkende): Anders (1) sist
        await page.locator('#sortering').selectOption('antall')
        await expect(spillernavn.last()).toHaveText('Anders Berg')
    })

    test('viser total sum ved navnet og frister på spillerkort', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')

        const kariKort = page.getByRole('button', { name: /Kari Hansen/ })
        await expect(kariKort).toContainText('700 kr')
        await expect(kariKort).toContainText('denne sesongen')
        await expect(kariKort).toContainText('0 kr')
        await expect(kariKort).toContainText('Frist 15. mars')
        await expect(kariKort).toContainText('400 kr')
        await expect(kariKort).toContainText('Frist 15. april')

        const olaKort = page.getByRole('button', { name: /Ola Nordmann/ })
        await expect(olaKort).toContainText('350 kr')
        await expect(olaKort).toContainText('150 kr')

        await klikkKnapp(page, 'Alle sesonger')
        await expect(kariKort).toContainText('800 kr')
        await expect(kariKort).toContainText('alle sesonger')
    })

    test('ekspanderer spillerkort, viser bøter, sesongfilter og åpner Vipps-dialog', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')

        await klikkKnapp(page, /Ola Nordmann/)

        await forventTekst(page, 'Rakk ikke bussen')
        await forventTekst(page, 'Vis betalte bøter (1)')
        await forventKnappSkjult(page, 'Rediger')
        await expect(page.locator('#sesong-7')).toBeVisible()

        await page.locator('#sesong-7').selectOption('alle')
        await forventTekst(page, 'Statistikk for alle sesonger')
        const betalingsBoks = page.getByRole('button', { name: 'Betal bøter i Vipps' }).locator('..')
        await expect(betalingsBoks).toContainText('150 kr')
        await expect(betalingsBoks).toContainText('Frist 15. mars')

        await klikkKnapp(page, 'Betal bøter i Vipps')
        await forventOverskrift(page, 'Betal bøter i vipps')
        await expect(page.getByText('150 kr', { exact: true }).last()).toBeVisible()

        await klikkKnapp(page, 'Avbryt')
        await forventOverskriftSkjult(page, 'Betal bøter i vipps')
    })

    test('åpner Vipps-lenke gjentatte ganger og også når utklippstavle feiler', async ({ page, context }) => {
        const vippsForesporsler: string[] = []
        await page.route('https://qr.vipps.no/**', async (route) => {
            vippsForesporsler.push(route.request().url())
            await route.fulfill({ status: 204 })
        })

        await page.addInitScript(() => {
            Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                value: {
                    writeText: () => Promise.reject(new DOMException('Ikke tillatt', 'NotAllowedError')),
                },
            })
        })

        await lastSide(page, context, '/', 'gjest')
        await klikkKnapp(page, /Ola Nordmann/)
        await klikkKnapp(page, 'Betal bøter i Vipps')
        await forventOverskrift(page, 'Betal bøter i vipps')

        const vippsLenke = page.getByRole('link', { name: 'Åpne Vipps' })
        const forventetUrl =
            'https://qr.vipps.no/28/2/01/031/97513023?v=1&a=15000&m=B%C3%B8ter%20for%20m%C3%A5neden%20februar'
        await expect(vippsLenke).toHaveAttribute('href', forventetUrl)

        await vippsLenke.click()
        await expect.poll(() => vippsForesporsler.length).toBe(1)

        await vippsLenke.click()
        await expect.poll(() => vippsForesporsler.length).toBe(2)
        expect(vippsForesporsler).toEqual([forventetUrl, forventetUrl])
    })

    test('innlogget bruker ser egen spiller prioritert øverst', async ({ page, context }) => {
        await lastSide(page, context, '/', 'bruker')
        await expect(page.getByLabel('Din spiller').first()).toBeVisible()

        // Første h3 på siden er prioritert spiller (Ola Nordmann, spiller_id=7)
        await expect(page.locator('h3').first()).toHaveText('Ola Nordmann')
    })

    test('gjest kan stjernemerke favorittspiller og beholde den øverst etter reload', async ({ page, context }) => {
        await lastSide(page, context, '/', 'gjest')
        await forventOverskrift(page, 'Anders Berg')

        const andersKort = page.getByRole('button', { name: /Anders Berg/ })
        await andersKort.getByRole('button', { name: 'Legg til som favoritt' }).click()

        await expect(page.locator('h3').first()).toHaveText('Anders Berg')

        await page.reload()
        await expect(page.locator('h3').first()).toHaveText('Anders Berg')
    })

    test('har ingen horisontal overflow på smal Android-skjerm', async ({ page, context }) => {
        const skjermBredde = 360
        await page.setViewportSize({ width: skjermBredde, height: 800 })

        const forventIngenHorisontalOverflow = async (kontekst: string) => {
            const maal = await page.evaluate(() => ({
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
            }))
            expect(maal.scrollWidth, `${kontekst}: ${JSON.stringify(maal)}`).toBeLessThanOrEqual(skjermBredde)
            expect(maal.innerWidth, `${kontekst}: ${JSON.stringify(maal)}`).toBeLessThanOrEqual(skjermBredde)
        }

        await lastSide(page, context, '/', 'admin')
        await forventOverskrift(page, 'Ola Nordmann')
        await forventIngenHorisontalOverflow('forside')

        // Sjekk også med ekspandert spillerkort (inneholder sesong-select)
        await page
            .getByRole('button', { name: /Ola Nordmann/ })
            .first()
            .click()
        await expect(page.locator('#sesong-7')).toBeVisible()
        await forventIngenHorisontalOverflow('forside med ekspandert spillerkort')

        await lastSide(page, context, '/boter', 'admin')
        await forventOverskrift(page, /Bøtesatser/)
        await forventIngenHorisontalOverflow('bøtesatser')

        await lastSide(page, context, '/minside', 'admin')
        await forventOverskrift(page, 'Min side')
        await forventIngenHorisontalOverflow('min side')

        await lastSide(page, context, '/boter/sjef', 'admin')
        await forventOverskrift(page, 'Legg til bot')
        await forventIngenHorisontalOverflow('botsjef')
    })
})
