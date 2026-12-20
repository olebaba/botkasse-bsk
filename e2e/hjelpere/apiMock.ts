import type { Page } from '@playwright/test'
import {
    TEST_DATO,
    lagTestForseelser,
    lagTestSpillere,
    lagTestUtgifter,
    type TestForseelse,
    type TestSpiller,
    type TestUtgift,
} from './testdata.ts'
import { behandleBoterRute, behandleBrukerProfilRute, behandleSpillereRute, jsonSvar } from './apiRuter.ts'

export interface SpillerInfoMock {
    id: string
    navn: string
    visNavn: string
    totalSum: number
}

export interface ApiMockKontroller {
    spillere: TestSpiller[]
    forseelser: TestForseelse[]
    utgifter: TestUtgift[]
    opprettedeBoter: Array<{
        spillerId: string
        beløp: number
        dato: string
        forseelsesId: string
        kommentar?: string
    }>
    oppdatertProfil: Array<{ brukerId: string; navn: string | null; mobilnummer: string | null }>
}

export interface ApiMockValg {
    spillere?: TestSpiller[]
    forseelser?: TestForseelse[]
    utgifter?: TestUtgift[]
    spillerInfo?: SpillerInfoMock
}

export const settOppApiMock = async (page: Page, valg: ApiMockValg = {}): Promise<ApiMockKontroller> => {
    await page.clock.install({ time: new Date(TEST_DATO) })

    const kontroller: ApiMockKontroller = {
        spillere: valg.spillere ?? lagTestSpillere(),
        forseelser: valg.forseelser ?? lagTestForseelser(),
        utgifter: valg.utgifter ?? lagTestUtgifter(),
        opprettedeBoter: [],
        oppdatertProfil: [],
    }

    const spillerInfo: SpillerInfoMock = valg.spillerInfo ?? {
        id: '7',
        navn: 'Ola Nordmann',
        visNavn: 'true',
        totalSum: 350,
    }

    // Fanger alle /api/**-kall slik at ingen test noen gang treffer Postgres
    await page.route('**/api/**', async (route) => {
        const request = route.request()
        const url = new URL(request.url())
        const path = url.pathname
        const method = request.method()

        const cookies = await page.context().cookies(request.url())
        const harRolle = cookies.some((cookie) => cookie.name === 'e2e_rolle' && cookie.value.length > 0)
        if (!harRolle) {
            return jsonSvar(route, { error: 'Ikke innlogget' }, 401)
        }

        if (path === '/api/spillere') {
            const svar = behandleSpillereRute(route, url, kontroller)
            if (svar) return svar
        }

        if (path.startsWith('/api/spillere/')) {
            const brukerId = path.replace('/api/spillere/', '')
            const svar = behandleBrukerProfilRute(route, brukerId, kontroller, spillerInfo)
            if (svar) return svar
        }

        if (path === '/api/boter' || path.startsWith('/api/boter/')) {
            const svar = behandleBoterRute(route, url, kontroller)
            if (svar) return svar
        }

        if (path === '/api/utgifter' && method === 'GET') {
            return jsonSvar(route, kontroller.utgifter)
        }

        if (path.startsWith('/api/statistikk/') && method === 'GET') {
            return jsonSvar(route, {
                antallBoter: 5,
                totaltBelop: 600,
                innsamletBelop: 450,
                spillerMedFlestBoter: { navn: 'Ola Nordmann', antallBoter: 3 },
            })
        }

        return jsonSvar(route, { error: `Uventet API-kall i E2E-test: ${method} ${path}` }, 500)
    })

    return kontroller
}
