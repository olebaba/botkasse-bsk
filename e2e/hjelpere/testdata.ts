export type TestBot = {
    id: string
    spillerId: string
    belop: number
    dato: string
    forseelseId: string
    erBetalt: boolean
    kommentar?: string
}

export type TestSpiller = {
    id: string
    draktnummer: number
    navn: string
    visNavn: boolean
    boter: TestBot[]
}

export type TestForseelse = {
    id: string
    navn: string
    beløp: number
    beskrivelse: string
    oppdatert: string
    antallBoter?: number
}

export type TestUtgift = {
    id: number
    utgift: string
    beløp: number
    dato: string
}

export const TEST_DATO = '2026-03-15T12:00:00Z'
export const GJELDENDE_SESONG = '2025/2026'

const iDagDato = '2026-03-15'
const forrigeManedDato = '2026-02-10'
const forrigeSesongDato = '2025-06-15'

export const lagTestForseelser = (): TestForseelse[] => [
    {
        id: '1',
        navn: '⏰ For sent til trening',
        beløp: 50,
        beskrivelse: 'Komme for sent til oppmøte på trening',
        oppdatert: '2025-09-01',
    },
    {
        id: '2',
        navn: '👕 Glemte drakt',
        beløp: 100,
        beskrivelse: 'Møte opp uten kampdrakt',
        oppdatert: '2025-10-15',
    },
    {
        id: '3',
        navn: '📱 Mobil i garderoben',
        beløp: 75,
        beskrivelse: 'Telefon ringer under taktikkmøte',
        oppdatert: '2025-08-20',
    },
]

export const lagTestSpillere = (): TestSpiller[] => [
    {
        id: '7',
        draktnummer: 7,
        navn: 'Ola Nordmann',
        visNavn: true,
        boter: [
            {
                id: '101',
                spillerId: '7',
                forseelseId: '1',
                belop: 150,
                dato: forrigeManedDato,
                erBetalt: false,
                kommentar: 'Rakk ikke bussen',
            },
            {
                id: '102',
                spillerId: '7',
                forseelseId: '2',
                belop: 200,
                dato: forrigeManedDato,
                erBetalt: true,
            },
        ],
    },
    {
        id: '10',
        draktnummer: 10,
        navn: 'Kari Hansen',
        visNavn: true,
        boter: [
            {
                id: '201',
                spillerId: '10',
                forseelseId: '2',
                belop: 400,
                dato: iDagDato,
                erBetalt: false,
                kommentar: 'Glemte drakt hjemme',
            },
            {
                id: '202',
                spillerId: '10',
                forseelseId: '1',
                belop: 300,
                dato: forrigeManedDato,
                erBetalt: true,
            },
            {
                id: '203',
                spillerId: '10',
                forseelseId: '1',
                belop: 100,
                dato: forrigeSesongDato,
                erBetalt: true,
                kommentar: 'Fra forrige sesong',
            },
        ],
    },
    {
        id: '22',
        draktnummer: 22,
        navn: 'Anders Berg',
        visNavn: true,
        boter: [
            {
                id: '301',
                spillerId: '22',
                forseelseId: '1',
                belop: 50,
                dato: forrigeManedDato,
                erBetalt: true,
            },
        ],
    },
    {
        id: '99',
        draktnummer: 99,
        navn: 'Skjult Spiller',
        visNavn: false,
        boter: [
            {
                id: '401',
                spillerId: '99',
                forseelseId: '1',
                belop: 250,
                dato: forrigeSesongDato,
                erBetalt: true,
            },
        ],
    },
]

export const lagTestUtgifter = (): TestUtgift[] => [
    {
        id: 1,
        utgift: 'Pizza på lagfest',
        beløp: 350,
        dato: forrigeManedDato,
    },
    {
        id: 2,
        utgift: 'Drikke til julebord',
        beløp: 150,
        dato: iDagDato,
    },
]

// Betalte bøter (200 + 300 + 100 + 50 + 250 = 900) - utgifter (350 + 150 = 500) = 400
export const FORVENTET_LAGKASSE = 400
