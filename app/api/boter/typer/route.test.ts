import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextResponse } from 'next/server'

vi.mock('@vercel/postgres', () => ({
    sql: vi.fn(),
}))

vi.mock('@/lib/auth/apiAuth.ts', () => ({
    krevInnlogget: vi.fn(),
    krevAdmin: vi.fn(),
}))

import { sql } from '@vercel/postgres'
import { krevInnlogget } from '@/lib/auth/apiAuth.ts'
import { GET } from './route.ts'
import { pgFeil, sqlTekst, stilleFeillogg } from '@/app/api/spillere/testHjelpere.ts'

const somInnlogget = () => vi.mocked(krevInnlogget).mockResolvedValue({ user: { id: '1', type: 'user' } as never })

describe('GET /api/boter/typer', () => {
    afterEach(() => {
        vi.clearAllMocks()
        vi.restoreAllMocks()
    })

    it('returnerer 401 og kaller ikke databasen når bruker ikke er innlogget', async () => {
        vi.mocked(krevInnlogget).mockResolvedValue({
            error: NextResponse.json({ error: 'Ikke innlogget' }, { status: 401 }),
        })

        const svar = await GET()
        expect(svar.status).toBe(401)
        expect(sql).not.toHaveBeenCalled()
    })

    it('returnerer forseelser med antallBoter sortert etter mest brukte øverst', async () => {
        somInnlogget()
        vi.mocked(sql).mockResolvedValue({
            rows: [
                {
                    id: 2,
                    navn: '👕 Glemte drakt',
                    beløp: '100',
                    beskrivelse: 'Møte opp uten kampdrakt',
                    oppdatert: '2025-10-15',
                    antall_boter: '12',
                },
                {
                    id: 1,
                    navn: '⏰ For sent til trening',
                    beløp: 50,
                    beskrivelse: 'Komme for sent',
                    oppdatert: '2025-09-01',
                    antall_boter: '0',
                },
            ],
        } as never)

        const svar = await GET()
        expect(svar.status).toBe(200)
        expect(await svar.json()).toEqual([
            {
                id: '2',
                navn: '👕 Glemte drakt',
                beløp: 100,
                beskrivelse: 'Møte opp uten kampdrakt',
                oppdatert: '2025-10-15',
                antallBoter: 12,
            },
            {
                id: '1',
                navn: '⏰ For sent til trening',
                beløp: 50,
                beskrivelse: 'Komme for sent',
                oppdatert: '2025-09-01',
                antallBoter: 0,
            },
        ])

        const query = sqlTekst(vi.mocked(sql).mock.calls[0])
        expect(query).toContain('LEFT JOIN bøter')
        expect(query).toContain('ORDER BY COUNT(b.id) DESC')
    })

    it('returnerer 500 ved databasefeil', async () => {
        somInnlogget()
        const feillogg = stilleFeillogg()
        vi.mocked(sql).mockRejectedValue(pgFeil('08006'))

        const svar = await GET()
        expect(svar.status).toBe(500)
        expect(await svar.json()).toEqual({ error: 'Feil ved henting av forseelser.' })
        expect(feillogg).toHaveBeenCalledWith('Feil ved henting av forseelser', '08006')
    })
})
