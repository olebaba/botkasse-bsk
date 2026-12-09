import type { Page, Route } from '@playwright/test'
import {
    TEST_DATO,
    lagTestForseelser,
    lagTestSpillere,
    lagTestUtgifter,
    type TestForseelse,
    type TestSpiller,
    type TestUtgift,
} from './testdata.ts'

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
    spillerInfo?: { id: string; navn: string; visNavn: string; totalSum: number }
}

const jsonSvar = (route: Route, body: unknown, status = 200) =>
    route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
    })

export const settOppApiMock = async (page: Page, valg: ApiMockValg = {}): Promise<ApiMockKontroller> => {
    await page.clock.install({ time: new Date(TEST_DATO) })

    const kontroller: ApiMockKontroller = {
        spillere: valg.spillere ?? lagTestSpillere(),
        forseelser: valg.forseelser ?? lagTestForseelser(),
        utgifter: valg.utgifter ?? lagTestUtgifter(),
        opprettedeBoter: [],
        oppdatertProfil: [],
    }

    const spillerInfo = valg.spillerInfo ?? {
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

        if (path === '/api/spillere') {
            if (method === 'GET') {
                return jsonSvar(route, { spillere: kontroller.spillere })
            }
            if (method === 'POST') {
                const body = request.postDataJSON() as { draktnummer: number; navn: string }
                if (kontroller.spillere.some((s) => s.draktnummer === body.draktnummer)) {
                    return jsonSvar(route, { error: 'Draktnummeret er allerede i bruk.' }, 409)
                }
                const nySpiller: TestSpiller = {
                    id: String(body.draktnummer),
                    draktnummer: body.draktnummer,
                    navn: body.navn,
                    visNavn: true,
                    boter: [],
                }
                kontroller.spillere.push(nySpiller)
                return jsonSvar(route, { spiller: nySpiller }, 201)
            }
            if (method === 'PUT') {
                const body = request.postDataJSON() as {
                    spiller_id: number
                    navn: string
                    visNavn: boolean
                    nyttDraktnummer?: number
                }
                const eksisterende = kontroller.spillere.find((s) => s.id === String(body.spiller_id))
                if (!eksisterende) {
                    return jsonSvar(route, { error: 'Fant ikke spiller.' }, 404)
                }
                const nyttNummer = body.nyttDraktnummer ?? eksisterende.draktnummer
                const oppdatert: TestSpiller = {
                    ...eksisterende,
                    id: String(nyttNummer),
                    draktnummer: nyttNummer,
                    navn: body.navn,
                    visNavn: body.visNavn,
                }
                kontroller.spillere = kontroller.spillere.map((s) => (s.id === eksisterende.id ? oppdatert : s))
                return jsonSvar(route, { spiller: oppdatert })
            }
            if (method === 'DELETE') {
                const spillerId = url.searchParams.get('spiller_id')
                kontroller.spillere = kontroller.spillere.filter((s) => s.id !== spillerId)
                return jsonSvar(route, { message: 'Spiller slettet.' })
            }
        }

        if (path.startsWith('/api/spillere/')) {
            const brukerId = path.replace('/api/spillere/', '')
            if (method === 'GET') {
                return jsonSvar(route, spillerInfo)
            }
            if (method === 'POST') {
                const bodyTekst = request.postData() ?? ''
                const navnMatch = bodyTekst.match(/name="Navn"\r?\n\r?\n([^\r\n]*)/)
                const mobilMatch = bodyTekst.match(/name="Mobilnummer"\r?\n\r?\n([^\r\n]*)/)
                kontroller.oppdatertProfil.push({
                    brukerId,
                    navn: navnMatch?.[1] ?? null,
                    mobilnummer: mobilMatch?.[1] ?? null,
                })
                return jsonSvar(route, 'Oppdatering vellykket.')
            }
        }

        if (path === '/api/boter/typer' && method === 'GET') {
            return jsonSvar(route, kontroller.forseelser)
        }

        if (path === '/api/utgifter' && method === 'GET') {
            return jsonSvar(route, kontroller.utgifter)
        }

        if (path === '/api/boter/betal' && method === 'POST') {
            const { botIder } = request.postDataJSON() as { botIder: string[] }
            kontroller.spillere.forEach((spiller) => {
                spiller.boter = spiller.boter.map((bot) =>
                    botIder.includes(bot.id) ? { ...bot, erBetalt: !bot.erBetalt } : bot,
                )
            })
            return jsonSvar(route, { ok: true })
        }

        if (path.startsWith('/api/boter/') && method === 'POST') {
            const spillerId = path.replace('/api/boter/', '')
            const body = request.postDataJSON() as {
                beløp: number
                dato: string
                forseelsesId: string
                kommentar?: string
            }
            kontroller.opprettedeBoter.push({ spillerId, ...body })
            return jsonSvar(route, { ok: true }, 201)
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
