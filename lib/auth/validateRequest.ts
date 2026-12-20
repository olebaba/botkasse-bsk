import { cache } from 'react'
import type { Session, User } from 'lucia'
import { cookies } from 'next/headers'
import { lucia } from '@/lib/auth/authConfig.ts'

export const E2E_ROLLE_COOKIE = 'e2e_rolle'
export const E2E_GJESTEKODE = 'e2e-gjestekode'

const E2E_BRUKERE: Record<'gjest' | 'bruker' | 'admin', User> = {
    gjest: { id: 'e2e-gjest', brukernavn: 'gjest', type: 'gjest', spiller_id: null },
    bruker: { id: 'e2e-bruker', brukernavn: '91234567', type: 'bruker', spiller_id: '7' },
    admin: { id: 'e2e-admin', brukernavn: '98765432', type: 'admin', spiller_id: '10' },
}

export const erPlaywrightTestAuth = () =>
    process.env.PLAYWRIGHT_TEST_AUTH === 'true' && !process.env.VERCEL && !process.env.VERCEL_ENV

export const validateRequest = cache(async (): Promise<{ user: User | null; session: Session | null }> => {
    const cookieStore = await cookies()

    if (erPlaywrightTestAuth()) {
        const rolle = cookieStore.get(E2E_ROLLE_COOKIE)?.value
        if (rolle === 'gjest' || rolle === 'bruker' || rolle === 'admin') {
            const user = E2E_BRUKERE[rolle]
            const session: Session = {
                id: `e2e-session-${rolle}`,
                userId: user.id,
                fresh: false,
                expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            }
            return { user, session }
        }
        return { user: null, session: null }
    }

    const sessionId = cookieStore.get(lucia.sessionCookieName)?.value ?? null

    if (!sessionId) {
        return {
            user: null,
            session: null,
        }
    }

    const result = await lucia.validateSession(sessionId)
    try {
        if (result.session && result.session.fresh) {
            const sessionCookie = lucia.createSessionCookie(result.session.id)
            cookieStore.set(sessionCookie.name, sessionCookie.value, sessionCookie.attributes)
        }
        if (!result.session) {
            const sessionCookie = lucia.createBlankSessionCookie()
            cookieStore.set(sessionCookie.name, sessionCookie.value, sessionCookie.attributes)
        }
    } catch {
        // Next.js tillater ikke å sette cookies under rendering av Server Components
    }

    return {
        user: result.user,
        session: result.session,
    }
})
