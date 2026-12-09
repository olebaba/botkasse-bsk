import { describe, it, expect } from 'vitest'
import {
    MAKS_BELOP,
    MAKS_ID,
    MAKS_KOMMENTAR_LENGDE,
    parseBotIdParam,
    validerBelop,
    validerBotId,
    validerBotOppdatering,
    validerDato,
    validerErBetalt,
    validerForseelseId,
    validerKommentar,
} from './botValidering'

describe('validerBotId', () => {
    it('godtar positive heltall innenfor int32', () => {
        expect(validerBotId(1)).toEqual({ ok: true, verdi: 1 })
        expect(validerBotId(MAKS_ID)).toEqual({ ok: true, verdi: MAKS_ID })
    })

    it.each([0, -1, 1.5, MAKS_ID + 1, NaN, '1', null, undefined])('avviser %s', (verdi) => {
        expect(validerBotId(verdi).ok).toBe(false)
    })
})

describe('validerForseelseId', () => {
    it('godtar positive heltall', () => {
        expect(validerForseelseId(3)).toEqual({ ok: true, verdi: 3 })
    })

    it.each([0, -5, 2.2, '3', null, undefined])('avviser %s', (verdi) => {
        expect(validerForseelseId(verdi).ok).toBe(false)
    })
})

describe('validerBelop', () => {
    it('godtar positive heltall innenfor grenseverdi', () => {
        expect(validerBelop(50)).toEqual({ ok: true, verdi: 50 })
        expect(validerBelop(MAKS_BELOP)).toEqual({ ok: true, verdi: MAKS_BELOP })
    })

    it.each([0, -100, 49.5, MAKS_BELOP + 1, NaN, '50', null, undefined])('avviser %s', (verdi) => {
        expect(validerBelop(verdi).ok).toBe(false)
    })
})

describe('validerDato', () => {
    it('godtar gyldige datoer på YYYY-MM-DD-format', () => {
        expect(validerDato('2026-11-15')).toEqual({ ok: true, verdi: '2026-11-15' })
        expect(validerDato('2024-02-29')).toEqual({ ok: true, verdi: '2024-02-29' })
    })

    it.each(['', '15.11.2026', '2026-2-5', '2026-13-01', '2026-02-30', '2025-02-29', 20261115, null, undefined])(
        'avviser ugyldig dato %s',
        (verdi) => {
            expect(validerDato(verdi).ok).toBe(false)
        },
    )
})

describe('validerKommentar', () => {
    it('returnerer null for undefined, null og tom/blank tekst', () => {
        expect(validerKommentar(undefined)).toEqual({ ok: true, verdi: null })
        expect(validerKommentar(null)).toEqual({ ok: true, verdi: null })
        expect(validerKommentar('')).toEqual({ ok: true, verdi: null })
        expect(validerKommentar('   ')).toEqual({ ok: true, verdi: null })
    })

    it('trimmer kommentar og godtar opptil maks lengde', () => {
        expect(validerKommentar('  Kom 10 min for sent  ')).toEqual({ ok: true, verdi: 'Kom 10 min for sent' })
        const maksTekst = 'a'.repeat(MAKS_KOMMENTAR_LENGDE)
        expect(validerKommentar(maksTekst)).toEqual({ ok: true, verdi: maksTekst })
    })

    it('avviser for lang kommentar og ikke-strenger', () => {
        expect(validerKommentar('a'.repeat(MAKS_KOMMENTAR_LENGDE + 1)).ok).toBe(false)
        expect(validerKommentar(123).ok).toBe(false)
    })
})

describe('validerErBetalt', () => {
    it('godtar boolean', () => {
        expect(validerErBetalt(true)).toEqual({ ok: true, verdi: true })
        expect(validerErBetalt(false)).toEqual({ ok: true, verdi: false })
    })

    it.each(['true', 1, 0, null, undefined])('avviser %s', (verdi) => {
        expect(validerErBetalt(verdi).ok).toBe(false)
    })
})

describe('validerBotOppdatering', () => {
    const gyldig = {
        botId: 42,
        forseelseId: 3,
        belop: 100,
        dato: '2026-11-15',
        kommentar: '  Glemte drakt  ',
        erBetalt: true,
    }

    it('validerer gyldig oppdatering og trimmer kommentar', () => {
        expect(validerBotOppdatering(gyldig)).toEqual({
            ok: true,
            verdi: {
                botId: 42,
                forseelseId: 3,
                belop: 100,
                dato: '2026-11-15',
                kommentar: 'Glemte drakt',
                erBetalt: true,
            },
        })
    })

    it('godtar manglende kommentar som null', () => {
        const utenKommentar = { ...gyldig, kommentar: undefined }
        const resultat = validerBotOppdatering(utenKommentar)
        expect(resultat).toEqual({
            ok: true,
            verdi: {
                botId: 42,
                forseelseId: 3,
                belop: 100,
                dato: '2026-11-15',
                kommentar: null,
                erBetalt: true,
            },
        })
    })

    it.each([null, undefined, 'tekst', []])('avviser ikke-objekt %s', (verdi) => {
        expect(validerBotOppdatering(verdi)).toEqual({ ok: false, feil: 'Ugyldig forespørsel.' })
    })

    it('avviser når ett felt er ugyldig', () => {
        expect(validerBotOppdatering({ ...gyldig, botId: 0 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, forseelseId: -1 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, belop: 0 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, dato: '2026-02-30' }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, kommentar: 42 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, erBetalt: 'ja' }).ok).toBe(false)
    })
})

describe('parseBotIdParam', () => {
    it('parser gyldig positivt heltall', () => {
        expect(parseBotIdParam('42')).toEqual({ ok: true, verdi: 42 })
    })

    it.each([null, '', '0', '-5', '42a', '1.5', String(MAKS_ID + 1)])('avviser %s', (verdi) => {
        expect(parseBotIdParam(verdi).ok).toBe(false)
    })
})
