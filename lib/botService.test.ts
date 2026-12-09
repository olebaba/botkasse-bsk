import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { oppdaterBot, slettBot } from './botService'

const jsonRespons = (body: unknown, status: number) => new Response(JSON.stringify(body), { status })

describe('botService', () => {
    const fetchMock = vi.fn()

    beforeEach(() => {
        fetchMock.mockReset()
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    describe('oppdaterBot', () => {
        const endringer = {
            forseelseId: 3,
            belop: 150,
            dato: '2026-11-15',
            kommentar: 'Glemte drakt',
            erBetalt: true,
        }

        it('sender PUT til /api/boter og returnerer oppdatert bot', async () => {
            const bot = {
                id: '42',
                spillerId: '7',
                belop: 150,
                dato: '2026-11-15T00:00:00.000Z',
                forseelseId: '3',
                erBetalt: true,
                kommentar: 'Glemte drakt',
            }
            fetchMock.mockResolvedValue(jsonRespons({ bot }, 200))

            const resultat = await oppdaterBot(42, endringer)

            expect(resultat).toEqual(bot)
            expect(fetchMock).toHaveBeenCalledTimes(1)
            expect(fetchMock).toHaveBeenCalledWith('/api/boter', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ botId: 42, ...endringer }),
            })
        })

        it('kaster serverens feilmelding ved 404', async () => {
            fetchMock.mockResolvedValue(jsonRespons({ error: 'Fant ikke boten.' }, 404))

            await expect(oppdaterBot(42, endringer)).rejects.toThrow(new Error('Fant ikke boten.'))
        })

        it('kaster serverens feilmelding ved 409', async () => {
            fetchMock.mockResolvedValue(jsonRespons({ error: 'Valgt forseelse finnes ikke.' }, 409))

            await expect(oppdaterBot(42, endringer)).rejects.toThrow(new Error('Valgt forseelse finnes ikke.'))
        })

        it('kaster standardmelding når feilresponsen ikke er JSON', async () => {
            fetchMock.mockResolvedValue(new Response('<html>feil</html>', { status: 500 }))

            await expect(oppdaterBot(42, endringer)).rejects.toThrow(new Error('Kunne ikke oppdatere boten.'))
        })
    })

    describe('slettBot', () => {
        it('sender DELETE til /api/boter med bot_id', async () => {
            fetchMock.mockResolvedValue(jsonRespons({ message: 'Bot slettet.' }, 200))

            await expect(slettBot(42)).resolves.toBeUndefined()

            expect(fetchMock).toHaveBeenCalledTimes(1)
            expect(fetchMock).toHaveBeenCalledWith('/api/boter?bot_id=42', { method: 'DELETE' })
        })

        it('kaster serverens feilmelding ved 404', async () => {
            fetchMock.mockResolvedValue(jsonRespons({ error: 'Fant ikke boten.' }, 404))

            await expect(slettBot(42)).rejects.toThrow(new Error('Fant ikke boten.'))
        })

        it('kaster standardmelding når feilresponsen ikke er JSON', async () => {
            fetchMock.mockResolvedValue(new Response('<html>feil</html>', { status: 500 }))

            await expect(slettBot(42)).rejects.toThrow(new Error('Kunne ikke slette boten.'))
        })
    })
})
