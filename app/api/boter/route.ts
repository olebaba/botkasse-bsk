import { sql } from '@vercel/postgres'
import { NextResponse } from 'next/server'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'
import { krevAdmin } from '@/lib/auth/apiAuth.ts'
import dayjs from '@/lib/dayjs.ts'
import { parseBotIdParam, validerBotOppdatering } from '@/lib/botValidering.ts'

interface BotRow {
    id: number
    spiller_id: number
    beløp: number | string
    dato: string | Date
    forseelse_id: number
    er_betalt: boolean
    kommentar: string | null
}

const PG_FREMMEDNOKKEL_BRUDD = '23503'

const pgFeilkode = (error: unknown) => (error as { code?: string })?.code

const ugyldigForesporsel = () => NextResponse.json({ error: 'Ugyldig forespørsel.' }, { status: 400 })

const ikkeFunnet = () => NextResponse.json({ error: 'Fant ikke boten.' }, { status: 404 })

const lesJson = async (request: Request): Promise<unknown | undefined> => {
    try {
        return await request.json()
    } catch {
        return undefined
    }
}

const tilBot = (row: BotRow): Bot => ({
    id: String(row.id),
    spillerId: String(row.spiller_id),
    belop: Math.round(Number(row.beløp)),
    dato: dayjs(row.dato),
    forseelseId: String(row.forseelse_id),
    erBetalt: row.er_betalt,
    kommentar: row.kommentar ?? undefined,
})

export async function PUT(request: Request) {
    const auth = await krevAdmin()
    if ('error' in auth) return auth.error

    const body = await lesJson(request)
    if (body === undefined) {
        return ugyldigForesporsel()
    }

    const resultat = validerBotOppdatering(body)
    if (!resultat.ok) {
        return NextResponse.json({ error: resultat.feil }, { status: 400 })
    }

    const { botId, forseelseId, belop, dato, kommentar, erBetalt } = resultat.verdi

    try {
        const { rows } = await sql<BotRow>`
            UPDATE bøter
            SET forseelse_id = ${forseelseId},
                beløp = ${belop},
                dato = ${dato},
                kommentar = ${kommentar},
                er_betalt = ${erBetalt}
            WHERE id = ${botId}
            RETURNING id, spiller_id, beløp, dato, forseelse_id, er_betalt, kommentar
        `
        if (rows.length === 0) {
            return ikkeFunnet()
        }

        return NextResponse.json({ bot: tilBot(rows[0]) }, { status: 200 })
    } catch (error) {
        if (pgFeilkode(error) === PG_FREMMEDNOKKEL_BRUDD) {
            return NextResponse.json({ error: 'Valgt forseelse finnes ikke.' }, { status: 409 })
        }
        console.error('Feil ved oppdatering av bot', pgFeilkode(error))
        return NextResponse.json({ error: 'Kunne ikke oppdatere boten.' }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    const auth = await krevAdmin()
    if ('error' in auth) return auth.error

    const botIdParam = new URL(request.url).searchParams.get('bot_id')
    const resultat = parseBotIdParam(botIdParam)
    if (!resultat.ok) {
        return NextResponse.json({ error: resultat.feil }, { status: 400 })
    }

    try {
        const { rows } = await sql`
            DELETE FROM bøter
            WHERE id = ${resultat.verdi}
            RETURNING id
        `
        if (rows.length === 0) {
            return ikkeFunnet()
        }

        return NextResponse.json({ message: 'Bot slettet.' }, { status: 200 })
    } catch (error) {
        console.error('Feil ved sletting av bot', pgFeilkode(error))
        return NextResponse.json({ error: 'Kunne ikke slette boten.' }, { status: 500 })
    }
}
