import { sql } from '@vercel/postgres'
import { NextResponse } from 'next/server'
import { krevAdmin, krevInnlogget } from '@/lib/auth/apiAuth.ts'

export type Forseelse = {
    id: string
    navn: string
    beløp: number
    beskrivelse: string
    oppdatert: string
    antallBoter?: number
}

interface ForseelseRad {
    id: string | number
    navn: string
    beløp: number | string
    beskrivelse: string
    oppdatert: string
    antall_boter: number | string
}

const pgFeilkode = (error: unknown) => (error as { code?: string })?.code

export async function GET() {
    const auth = await krevInnlogget()
    if ('error' in auth) return auth.error

    try {
        const { rows } = await sql<ForseelseRad>`
            SELECT
                f.id,
                f.navn,
                f.beløp,
                f.beskrivelse,
                f.oppdatert,
                COUNT(b.id) AS antall_boter
            FROM forseelser f
            LEFT JOIN bøter b ON f.id = b.forseelse_id
            GROUP BY f.id, f.navn, f.beløp, f.beskrivelse, f.oppdatert
            ORDER BY COUNT(b.id) DESC, f.navn ASC
        `

        const forseelser: Forseelse[] = rows.map((rad) => ({
            id: String(rad.id),
            navn: rad.navn,
            beløp: Number(rad.beløp),
            beskrivelse: rad.beskrivelse,
            oppdatert: rad.oppdatert,
            antallBoter: Number(rad.antall_boter) || 0,
        }))

        return NextResponse.json(forseelser, { status: 200 })
    } catch (error) {
        console.error('Feil ved henting av forseelser', pgFeilkode(error))
        return NextResponse.json({ error: 'Feil ved henting av forseelser.' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    const auth = await krevAdmin()
    if ('error' in auth) return auth.error

    try {
        const { type, standard_belop } = await request.json()

        await sql`
      INSERT INTO forseelser (navn, beløp)
      VALUES (${type}, ${standard_belop})
    `
        return new Response('Bot-type lagt til', { status: 200 })
    } catch {
        return new Response('Kunne ikke legge til forseelse', { status: 500 })
    }
}
