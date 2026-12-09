import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('react', () => ({ cache: <T extends (...args: never[]) => unknown>(fn: T) => fn }))
vi.mock('next/headers', () => ({ cookies: vi.fn() }))
vi.mock('@/lib/auth/authConfig.ts', () => ({
    lucia: {
        sessionCookieName: 'auth_session',
        validateSession: vi.fn(),
        createSessionCookie: vi.fn(),
        createBlankSessionCookie: vi.fn(),
    },
}))

import { cookies } from 'next/headers'
import { lucia } from '@/lib/auth/authConfig.ts'
import { validateRequest } from '@/lib/auth/validateRequest.ts'

beforeEach(() => {
    vi.clearAllMocks()
    delete process.env.PLAYWRIGHT_TEST_AUTH
    delete process.env.VERCEL
    delete process.env.VERCEL_ENV
})

describe('validateRequest', () => {
    it('returnerer syntetisk bruker uten å kalle Lucia når PLAYWRIGHT_TEST_AUTH er aktivert', async () => {
        process.env.PLAYWRIGHT_TEST_AUTH = 'true'
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn((navn: string) => (navn === 'e2e_rolle' ? { value: 'admin' } : undefined)),
            set: vi.fn(),
        } as never)

        const resultat = await validateRequest()

        expect(resultat.user).toEqual({ id: 'e2e-admin', brukernavn: '98765432', type: 'admin', spiller_id: '10' })
        expect(resultat.session?.userId).toBe('e2e-admin')
        expect(lucia.validateSession).not.toHaveBeenCalled()
    })

    it('returnerer null uten å kalle Lucia i testmodus når e2e_rolle-cookie mangler', async () => {
        process.env.PLAYWRIGHT_TEST_AUTH = 'true'
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn().mockReturnValue(undefined),
            set: vi.fn(),
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user: null, session: null })
        expect(lucia.validateSession).not.toHaveBeenCalled()
    })

    it('aktiverer aldri testmodus på Vercel (production eller preview)', async () => {
        process.env.PLAYWRIGHT_TEST_AUTH = 'true'
        process.env.VERCEL = '1'
        process.env.VERCEL_ENV = 'preview'
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn((navn: string) => (navn === 'e2e_rolle' ? { value: 'admin' } : undefined)),
            set: vi.fn(),
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user: null, session: null })
    })

    it('returnerer null når sesjonskake mangler', async () => {
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn().mockReturnValue(undefined),
            set: vi.fn(),
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user: null, session: null })
        expect(lucia.validateSession).not.toHaveBeenCalled()
    })

    it('oppdaterer sesjonskake når sesjonen er fornyet (fresh)', async () => {
        const sett = vi.fn()
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn().mockReturnValue({ value: 'sesjon-1' }),
            set: sett,
        } as never)
        const user = { id: 'bruker-1', brukernavn: 'ola', type: 'admin', spiller_id: '7' }
        const session = { id: 'sesjon-1', fresh: true }
        vi.mocked(lucia.validateSession).mockResolvedValue({ user, session } as never)
        vi.mocked(lucia.createSessionCookie).mockReturnValue({
            name: 'auth_session',
            value: 'sesjon-1',
            attributes: { secure: true },
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user, session })
        expect(sett).toHaveBeenCalledWith('auth_session', 'sesjon-1', { secure: true })
    })

    it('tømmer sesjonskake når sesjonen er ugyldig', async () => {
        const sett = vi.fn()
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn().mockReturnValue({ value: 'utlopt-sesjon' }),
            set: sett,
        } as never)
        vi.mocked(lucia.validateSession).mockResolvedValue({ user: null, session: null } as never)
        vi.mocked(lucia.createBlankSessionCookie).mockReturnValue({
            name: 'auth_session',
            value: '',
            attributes: { maxAge: 0 },
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user: null, session: null })
        expect(sett).toHaveBeenCalledWith('auth_session', '', { maxAge: 0 })
    })

    it('logger ikke feil når cookies.set kaster under rendering av Server Component', async () => {
        const feillogg = vi.spyOn(console, 'error').mockImplementation(() => {})
        const sett = vi.fn(() => {
            throw new Error('Cookies can only be modified in a Server Action or Route Handler.')
        })
        vi.mocked(cookies).mockResolvedValue({
            get: vi.fn().mockReturnValue({ value: 'sesjon-1' }),
            set: sett,
        } as never)
        const user = { id: 'bruker-1', brukernavn: 'ola', type: 'admin', spiller_id: '7' }
        const session = { id: 'sesjon-1', fresh: true }
        vi.mocked(lucia.validateSession).mockResolvedValue({ user, session } as never)
        vi.mocked(lucia.createSessionCookie).mockReturnValue({
            name: 'auth_session',
            value: 'sesjon-1',
            attributes: { secure: true },
        } as never)

        const resultat = await validateRequest()

        expect(resultat).toEqual({ user, session })
        expect(feillogg).not.toHaveBeenCalled()
        feillogg.mockRestore()
    })
})
