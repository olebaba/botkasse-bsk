import type { Route } from '@playwright/test'
import type { ApiMockKontroller, SpillerInfoMock } from './apiMock.ts'
import type { TestSpiller } from './testdata.ts'

export const jsonSvar = (route: Route, body: unknown, status = 200) =>
    route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
    })

export const behandleSpillereRute = (route: Route, url: URL, kontroller: ApiMockKontroller) => {
    const request = route.request()
    const method = request.method()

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

    return null
}

export const behandleBrukerProfilRute = (
    route: Route,
    brukerId: string,
    kontroller: ApiMockKontroller,
    spillerInfo: SpillerInfoMock,
) => {
    const request = route.request()
    const method = request.method()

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

    return null
}

export const behandleBoterRute = (route: Route, path: string, kontroller: ApiMockKontroller) => {
    const request = route.request()
    const method = request.method()

    if (path === '/api/boter/typer' && method === 'GET') {
        return jsonSvar(route, kontroller.forseelser)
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

    return null
}
