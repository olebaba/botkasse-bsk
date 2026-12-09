import dayjs from '@/lib/dayjs.ts'
import type { Valideringsresultat } from '@/lib/spillerValidering.ts'

export const MAKS_ID = 2147483647
export const MAKS_BELOP = 2147483647
export const MAKS_KOMMENTAR_LENGDE = 500

const UGYLDIG_FORESPORSEL = 'Ugyldig forespørsel.'
const BOT_ID_FEIL = 'Bot-id må være et positivt heltall.'
const FORSEELSE_ID_FEIL = 'Forseelse må velges.'
const BELOP_FEIL = 'Beløp må være et positivt heltall.'
const DATO_FEIL = 'Dato må være på formatet ÅÅÅÅ-MM-DD.'

const lesObjekt = (data: unknown): Record<string, unknown> | null =>
    typeof data === 'object' && data !== null && !Array.isArray(data) ? (data as Record<string, unknown>) : null

const validerPositivtHeltall = (verdi: unknown, maks: number, feil: string): Valideringsresultat<number> => {
    if (typeof verdi === 'number' && Number.isInteger(verdi) && verdi > 0 && verdi <= maks) {
        return { ok: true, verdi }
    }
    return { ok: false, feil }
}

export const validerBotId = (verdi: unknown): Valideringsresultat<number> =>
    validerPositivtHeltall(verdi, MAKS_ID, BOT_ID_FEIL)

export const validerForseelseId = (verdi: unknown): Valideringsresultat<number> =>
    validerPositivtHeltall(verdi, MAKS_ID, FORSEELSE_ID_FEIL)

export const validerBelop = (verdi: unknown): Valideringsresultat<number> =>
    validerPositivtHeltall(verdi, MAKS_BELOP, BELOP_FEIL)

export const validerDato = (verdi: unknown): Valideringsresultat<string> => {
    if (typeof verdi !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(verdi)) {
        return { ok: false, feil: DATO_FEIL }
    }
    const parset = dayjs(verdi)
    if (!parset.isValid() || parset.format('YYYY-MM-DD') !== verdi) {
        return { ok: false, feil: DATO_FEIL }
    }
    return { ok: true, verdi }
}

export const validerKommentar = (verdi: unknown): Valideringsresultat<string | null> => {
    if (verdi === undefined || verdi === null) {
        return { ok: true, verdi: null }
    }
    if (typeof verdi !== 'string') {
        return { ok: false, feil: 'Kommentar må være tekst.' }
    }
    const trimmet = verdi.trim()
    if (trimmet === '') {
        return { ok: true, verdi: null }
    }
    if (trimmet.length > MAKS_KOMMENTAR_LENGDE) {
        return { ok: false, feil: `Kommentar kan ikke være lengre enn ${MAKS_KOMMENTAR_LENGDE} tegn.` }
    }
    return { ok: true, verdi: trimmet }
}

export const validerErBetalt = (verdi: unknown): Valideringsresultat<boolean> =>
    typeof verdi === 'boolean' ? { ok: true, verdi } : { ok: false, feil: 'Betalt-status må være sann eller usann.' }

export type BotOppdatering = {
    botId: number
    forseelseId: number
    belop: number
    dato: string
    kommentar: string | null
    erBetalt: boolean
}

export const validerBotOppdatering = (data: unknown): Valideringsresultat<BotOppdatering> => {
    const objekt = lesObjekt(data)
    if (!objekt) {
        return { ok: false, feil: UGYLDIG_FORESPORSEL }
    }

    const botId = validerBotId(objekt.botId)
    if (!botId.ok) return botId

    const forseelseId = validerForseelseId(objekt.forseelseId)
    if (!forseelseId.ok) return forseelseId

    const belop = validerBelop(objekt.belop)
    if (!belop.ok) return belop

    const dato = validerDato(objekt.dato)
    if (!dato.ok) return dato

    const kommentar = validerKommentar(objekt.kommentar)
    if (!kommentar.ok) return kommentar

    const erBetalt = validerErBetalt(objekt.erBetalt)
    if (!erBetalt.ok) return erBetalt

    return {
        ok: true,
        verdi: {
            botId: botId.verdi,
            forseelseId: forseelseId.verdi,
            belop: belop.verdi,
            dato: dato.verdi,
            kommentar: kommentar.verdi,
            erBetalt: erBetalt.verdi,
        },
    }
}

export const parseBotIdParam = (verdi: string | null): Valideringsresultat<number> => {
    if (verdi === null || !/^\d+$/.test(verdi)) {
        return { ok: false, feil: BOT_ID_FEIL }
    }
    return validerBotId(Number(verdi))
}
