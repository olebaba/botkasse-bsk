import { describe, expect, it } from 'vitest'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import type { Spiller } from '@/lib/spillereService.ts'
import dayjs from '@/lib/dayjs.ts'
import {
    beregnAntallPerForseelse,
    filtrerForseelser,
    hentAntallForForseelse,
    sorterForseelser,
    splittForseelseNavn,
} from './forseelseSortering.ts'

const lagForseelse = (overstyring: Partial<Forseelse> = {}): Forseelse => ({
    id: '1',
    navn: '⏰ For sent til trening',
    beløp: 50,
    beskrivelse: 'Komme for sent til oppmøte',
    oppdatert: '2025-09-01',
    ...overstyring,
})

describe('splittForseelseNavn', () => {
    it('skiller emoji og tittel når navnet starter med emoji', () => {
        expect(splittForseelseNavn('⏰ For sent til trening')).toEqual({
            emoji: '⏰',
            tittel: 'For sent til trening',
        })
    })

    it('håndterer sammensatte emojier med hudtone og ZWJ', () => {
        expect(splittForseelseNavn('🏃🏻‍♂️‍➡️ Glemt oppvarming')).toEqual({
            emoji: '🏃🏻‍♂️‍➡️',
            tittel: 'Glemt oppvarming',
        })
    })

    it('beholder hele navnet som tittel når det ikke starter med emoji', () => {
        expect(splittForseelseNavn('For sent til trening')).toEqual({
            emoji: '',
            tittel: 'For sent til trening',
        })
    })

    it('håndterer tomt navn og navn med kun ett ord', () => {
        expect(splittForseelseNavn('')).toEqual({ emoji: '', tittel: '' })
        expect(splittForseelseNavn('Bot')).toEqual({ emoji: '', tittel: 'Bot' })
    })
})

describe('beregnAntallPerForseelse', () => {
    it('teller bøter på tvers av alle spillere', () => {
        const spillere: Spiller[] = [
            {
                id: '7',
                navn: 'Ola',
                boter: [
                    {
                        id: '1',
                        spillerId: '7',
                        belop: 50,
                        dato: dayjs('2026-02-01'),
                        forseelseId: '2',
                        erBetalt: false,
                    },
                    {
                        id: '2',
                        spillerId: '7',
                        belop: 100,
                        dato: dayjs('2026-02-02'),
                        forseelseId: '1',
                        erBetalt: true,
                    },
                ],
            },
            {
                id: '10',
                navn: 'Kari',
                boter: [
                    {
                        id: '3',
                        spillerId: '10',
                        belop: 50,
                        dato: dayjs('2026-02-03'),
                        forseelseId: '2',
                        erBetalt: true,
                    },
                ],
            },
        ]

        expect(beregnAntallPerForseelse(spillere)).toEqual({
            '1': 1,
            '2': 2,
        })
    })

    it('håndterer tom spillerliste og spillere uten bøter', () => {
        expect(beregnAntallPerForseelse([])).toEqual({})
        expect(beregnAntallPerForseelse([{ id: '1', navn: 'Tom', boter: [] }])).toEqual({})
    })
})

describe('hentAntallForForseelse', () => {
    it('foretrekker antallBoter fra forseelsen når det er satt', () => {
        const forseelse = lagForseelse({ id: '1', antallBoter: 7 })
        expect(hentAntallForForseelse(forseelse, { '1': 2 })).toBe(7)
    })

    it('faller tilbake på antallPerForseelse når antallBoter mangler', () => {
        const forseelse = lagForseelse({ id: '3' })
        expect(hentAntallForForseelse(forseelse, { '3': 4 })).toBe(4)
    })

    it('returnerer 0 når ingen telling finnes', () => {
        expect(hentAntallForForseelse(lagForseelse({ id: '9' }))).toBe(0)
    })
})

describe('sorterForseelser', () => {
    it('sorterer mest brukte forseelser øverst', () => {
        const f1 = lagForseelse({ id: '1', navn: '⏰ For sent til trening', antallBoter: 2 })
        const f2 = lagForseelse({ id: '2', navn: '👕 Glemte drakt', antallBoter: 9 })
        const f3 = lagForseelse({ id: '3', navn: '📱 Mobil i garderoben', antallBoter: 0 })

        const sortert = sorterForseelser([f1, f2, f3])
        expect(sortert.map((f) => f.id)).toEqual(['2', '1', '3'])
    })

    it('bruker norsk alfabetisk sortering på tittel (uten emoji) ved likt antall', () => {
        const f1 = lagForseelse({ id: '1', navn: '📱 Mobil i garderoben', antallBoter: 0 })
        const f2 = lagForseelse({ id: '2', navn: '👕 Glemte drakt', antallBoter: 0 })
        const f3 = lagForseelse({ id: '3', navn: '🍺 Åpen drikke', antallBoter: 0 })
        const f4 = lagForseelse({ id: '4', navn: '⏰ For sent til trening', antallBoter: 0 })

        const sortert = sorterForseelser([f1, f2, f3, f4])
        expect(sortert.map((f) => f.id)).toEqual(['4', '2', '1', '3'])
    })

    it('bruker antallPerForseelse som fallback når antallBoter ikke er satt på objektene', () => {
        const f1 = lagForseelse({ id: '1', navn: '⏰ For sent' })
        const f2 = lagForseelse({ id: '2', navn: '👕 Glemte drakt' })
        const f3 = lagForseelse({ id: '3', navn: '📱 Mobil' })

        const sortert = sorterForseelser([f1, f2, f3], { '3': 5, '1': 1 })
        expect(sortert.map((f) => f.id)).toEqual(['3', '1', '2'])
    })

    it('muterer ikke original listen', () => {
        const original = [lagForseelse({ id: '1', antallBoter: 1 }), lagForseelse({ id: '2', antallBoter: 5 })]
        const sortert = sorterForseelser(original)
        expect(original.map((f) => f.id)).toEqual(['1', '2'])
        expect(sortert.map((f) => f.id)).toEqual(['2', '1'])
    })
})

describe('filtrerForseelser', () => {
    const liste = [
        lagForseelse({
            id: '1',
            navn: '⏰ For sent til trening',
            beløp: 50,
            beskrivelse: 'Komme for sent til oppmøte',
        }),
        lagForseelse({ id: '2', navn: '👕 Glemte drakt', beløp: 100, beskrivelse: 'Møte opp uten kampdrakt' }),
        lagForseelse({ id: '3', navn: '📱 Mobil i garderoben', beløp: 75, beskrivelse: 'Telefon ringer under møte' }),
    ]

    it('returnerer alle ved tomt søk', () => {
        expect(filtrerForseelser(liste, '')).toHaveLength(3)
        expect(filtrerForseelser(liste, '   ')).toHaveLength(3)
    })

    it('filtrerer på navn uavhengig av store og små bokstaver', () => {
        expect(filtrerForseelser(liste, 'DRAKT').map((f) => f.id)).toEqual(['2'])
    })

    it('filtrerer på beskrivelse', () => {
        expect(filtrerForseelser(liste, 'telefon').map((f) => f.id)).toEqual(['3'])
    })

    it('filtrerer på beløp', () => {
        expect(filtrerForseelser(liste, '75').map((f) => f.id)).toEqual(['3'])
    })
})
