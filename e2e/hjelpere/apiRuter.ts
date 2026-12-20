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

export const behandleBoterRute = (route: Route, url: URL, kontroller: ApiMockKontroller) => {
    const request = route.request()
    const method = request.method()
    const path = url.pathname

    if (path === '/api/boter') {
        if (method === 'PUT') {
            const body = request.postDataJSON() as {
                botId: number
                forseelseId: number
                belop: number
                dato: string
                kommentar: string | null
                erBetalt: boolean
            }
            let oppdatertBot = null
            for (const spiller of kontroller.spillere) {
                spiller.boter = spiller.boter.map((bot) => {
                    if (bot.id === String(body.botId)) {
                        oppdatertBot = {
                            ...bot,
                            forseelseId: String(body.forseelseId),
                            belop: body.belop,
                            dato: body.dato,
                            kommentar: body.kommentar ?? undefined,
                            erBetalt: body.erBetalt,
                        }
                        return oppdatertBot
                    }
                    return bot
                })
            }
            if (!oppdatertBot) {
                return jsonSvar(route, { error: 'Fant ikke boten.' }, 404)
            }
            return jsonSvar(route, { bot: oppdatertBot })
        }

        if (method === 'DELETE') {
            const botId = url.searchParams.get('bot_id')
            let slettet = false
            kontroller.spillere.forEach((spiller) => {
                const forAntall = spiller.boter.length
                spiller.boter = spiller.boter.filter((bot) => bot.id !== botId)
                if (spiller.boter.length < forAntall) {
                    slettet = true
                }
            })
            if (!slettet) {
                return jsonSvar(route, { error: 'Fant ikke boten.' }, 404)
            }
            return jsonSvar(route, { message: 'Bot slettet.' })
        }
    }

    if (path === '/api/boter/typer' && method === 'GET') {
        const antallPerForseelse: Record<string, number> = {}
        for (const spiller of kontroller.spillere) {
            for (const bot of spiller.boter) {
                antallPerForseelse[bot.forseelseId] = (antallPerForseelse[bot.forseelseId] ?? 0) + 1
            }
        }
        const beriket = kontroller.forseelser
            .map((forseelse) => ({
                ...forseelse,
                antallBoter: forseelse.antallBoter ?? antallPerForseelse[forseelse.id] ?? 0,
            }))
            .sort((a, b) => b.antallBoter - a.antallBoter || a.navn.localeCompare(b.navn, 'nb'))
        return jsonSvar(route, beriket)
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
