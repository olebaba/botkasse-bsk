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
})
