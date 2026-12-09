import { describe, it, expect } from 'vitest'
import { MAKS_KOMMENTAR_LENGDE, parseBotIdParam, validerBotOppdatering } from './botValidering'

const INT32_MAKS = 2147483647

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

    it.each([undefined, null, '', '   '])('normaliserer tom eller manglende kommentar (%s) til null', (kommentar) => {
        const resultat = validerBotOppdatering({ ...gyldig, kommentar })
        expect(resultat).toEqual({
            ok: true,
            verdi: { ...gyldig, kommentar: null },
        })
    })

    it('godtar skuddårsdato og kommentar på maks lengde', () => {
        const maksKommentar = 'a'.repeat(MAKS_KOMMENTAR_LENGDE)
        const resultat = validerBotOppdatering({ ...gyldig, dato: '2024-02-29', kommentar: maksKommentar })
        expect(resultat.ok).toBe(true)
    })

    it.each([null, undefined, 'tekst', []])('avviser ikke-objekt %s', (verdi) => {
        expect(validerBotOppdatering(verdi)).toEqual({ ok: false, feil: 'Ugyldig forespørsel.' })
    })

    it.each(['', '15.11.2026', '2026-2-5', '2026-13-01', '2026-02-30', '2025-02-29'])(
        'avviser ugyldig dato %s',
        (dato) => {
            expect(validerBotOppdatering({ ...gyldig, dato }).ok).toBe(false)
        },
    )

    it('avviser ugyldige felter og grenseverdier', () => {
        expect(validerBotOppdatering({ ...gyldig, botId: 0 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, botId: INT32_MAKS + 1 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, forseelseId: -1 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, belop: 0 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, belop: 49.5 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, belop: INT32_MAKS + 1 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, kommentar: 'a'.repeat(MAKS_KOMMENTAR_LENGDE + 1) }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, kommentar: 42 }).ok).toBe(false)
        expect(validerBotOppdatering({ ...gyldig, erBetalt: 'ja' }).ok).toBe(false)
    })
})

describe('parseBotIdParam', () => {
    it('parser gyldig positivt heltall', () => {
        expect(parseBotIdParam('42')).toEqual({ ok: true, verdi: 42 })
    })

    it.each([null, '', '0', '-5', '42a', '1.5', String(INT32_MAKS + 1)])('avviser %s', (verdi) => {
        expect(parseBotIdParam(verdi).ok).toBe(false)
    })
})
