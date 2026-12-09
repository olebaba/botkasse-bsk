import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@vercel/postgres', () => ({ sql: vi.fn() }))
vi.mock('@/lib/auth/apiAuth.ts', () => ({ krevAdmin: vi.fn() }))

import { sql } from '@vercel/postgres'
import { DELETE, PUT } from '@/app/api/boter/route.ts'
import { lagRequest, pgFeil, somAdmin, sqlTekst, stilleFeillogg, uten } from '@/app/api/spillere/testHjelpere.ts'
import dayjs from '@/lib/dayjs.ts'

const URL_BOTER = 'http://localhost/api/boter'

const gyldigBody = {
    botId: 42,
    forseelseId: 3,
    belop: 150,
    dato: '2026-11-15',
    kommentar: '  Glemte drakt  ',
    erBetalt: true,
}

beforeEach(() => {
    vi.clearAllMocks()
})

describe('PUT /api/boter', () => {
    it.each([401, 403])('returnerer %i uten å spørre databasen', async (status) => {
        uten(status)

        const respons = await PUT(lagRequest('PUT', gyldigBody, URL_BOTER))

        expect(respons.status).toBe(status)
        expect(sql).not.toHaveBeenCalled()
    })

    it('returnerer 400 ved ugyldig JSON', async () => {
        somAdmin()

        const respons = await PUT(lagRequest('PUT', '{ugyldig', URL_BOTER))

        expect(respons.status).toBe(400)
        expect(await respons.json()).toEqual({ error: 'Ugyldig forespørsel.' })
        expect(sql).not.toHaveBeenCalled()
    })

    it('returnerer 400 ved ugyldig input uten å spørre databasen', async () => {
        somAdmin()

        const respons = await PUT(lagRequest('PUT', { ...gyldigBody, belop: 0 }, URL_BOTER))

        expect(respons.status).toBe(400)
        expect(await respons.json()).toEqual({ error: 'Beløp må være et positivt heltall.' })
        expect(sql).not.toHaveBeenCalled()
    })

    it('oppdaterer boten og returnerer 200 med formatert bot', async () => {
        somAdmin()
        vi.mocked(sql).mockResolvedValueOnce({
            rows: [
                {
                    id: 42,
                    spiller_id: 7,
                    beløp: '150.00',
                    dato: '2026-11-15',
                    forseelse_id: 3,
                    er_betalt: true,
                    kommentar: 'Glemte drakt',
                },
            ],
            rowCount: 1,
        } as never)

        const respons = await PUT(lagRequest('PUT', gyldigBody, URL_BOTER))

        expect(respons.status).toBe(200)
        const json = await respons.json()
        expect(json.bot).toMatchObject({
            id: '42',
            spillerId: '7',
            belop: 150,
            forseelseId: '3',
            erBetalt: true,
            kommentar: 'Glemte drakt',
        })
        expect(dayjs(json.bot.dato).format('YYYY-MM-DD')).toBe('2026-11-15')
        expect(sql).toHaveBeenCalledTimes(1)
        const kall = vi.mocked(sql).mock.calls[0]
        expect(sqlTekst(kall)).toBe(
            'UPDATE bøter SET forseelse_id = ?, beløp = ?, dato = ?, kommentar = ?, er_betalt = ? WHERE id = ? RETURNING id, spiller_id, beløp, dato, forseelse_id, er_betalt, kommentar',
        )
        expect(kall.slice(1)).toEqual([3, 150, '2026-11-15', 'Glemte drakt', true, 42])
    })

    it('returnerer 404 når boten ikke finnes', async () => {
        somAdmin()
        vi.mocked(sql).mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

        const respons = await PUT(lagRequest('PUT', gyldigBody, URL_BOTER))

        expect(respons.status).toBe(404)
        expect(await respons.json()).toEqual({ error: 'Fant ikke boten.' })
    })

    it('returnerer 409 ved ugyldig forseelse_id (23503)', async () => {
        somAdmin()
        vi.mocked(sql).mockRejectedValueOnce(pgFeil('23503'))

        const respons = await PUT(lagRequest('PUT', gyldigBody, URL_BOTER))

        expect(respons.status).toBe(409)
        expect(await respons.json()).toEqual({ error: 'Valgt forseelse finnes ikke.' })
    })

    it('returnerer 500 og logger kun feilkoden ved ukjent databasefeil', async () => {
        somAdmin()
        const feillogg = stilleFeillogg()
        vi.mocked(sql).mockRejectedValueOnce(pgFeil('42P01'))

        const respons = await PUT(lagRequest('PUT', gyldigBody, URL_BOTER))

        expect(respons.status).toBe(500)
        expect(await respons.json()).toEqual({ error: 'Kunne ikke oppdatere boten.' })
        expect(feillogg).toHaveBeenCalledWith('Feil ved oppdatering av bot', '42P01')
        feillogg.mockRestore()
    })
})

describe('DELETE /api/boter', () => {
    it.each([401, 403])('returnerer %i uten å spørre databasen', async (status) => {
        uten(status)

        const respons = await DELETE(new Request(`${URL_BOTER}?bot_id=42`, { method: 'DELETE' }))

        expect(respons.status).toBe(status)
        expect(sql).not.toHaveBeenCalled()
    })

    it('returnerer 400 ved ugyldig bot_id uten å spørre databasen', async () => {
        somAdmin()

        const respons = await DELETE(new Request(`${URL_BOTER}?bot_id=abc`, { method: 'DELETE' }))

        expect(respons.status).toBe(400)
        expect(sql).not.toHaveBeenCalled()
    })

    it('sletter boten og returnerer 200', async () => {
        somAdmin()
        vi.mocked(sql).mockResolvedValueOnce({ rows: [{ id: 42 }], rowCount: 1 } as never)

        const respons = await DELETE(new Request(`${URL_BOTER}?bot_id=42`, { method: 'DELETE' }))

        expect(respons.status).toBe(200)
        expect(await respons.json()).toEqual({ message: 'Bot slettet.' })
        const kall = vi.mocked(sql).mock.calls[0]
        expect(sqlTekst(kall)).toBe('DELETE FROM bøter WHERE id = ? RETURNING id')
        expect(kall.slice(1)).toEqual([42])
    })

    it('returnerer 404 når boten ikke finnes', async () => {
        somAdmin()
        vi.mocked(sql).mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

        const respons = await DELETE(new Request(`${URL_BOTER}?bot_id=999`, { method: 'DELETE' }))

        expect(respons.status).toBe(404)
        expect(await respons.json()).toEqual({ error: 'Fant ikke boten.' })
    })

    it('returnerer 500 og logger kun feilkoden ved databasefeil', async () => {
        somAdmin()
        const feillogg = stilleFeillogg()
        vi.mocked(sql).mockRejectedValueOnce(pgFeil('57014'))

        const respons = await DELETE(new Request(`${URL_BOTER}?bot_id=42`, { method: 'DELETE' }))

        expect(respons.status).toBe(500)
        expect(await respons.json()).toEqual({ error: 'Kunne ikke slette boten.' })
        expect(feillogg).toHaveBeenCalledWith('Feil ved sletting av bot', '57014')
        feillogg.mockRestore()
    })
})
