import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'

const hentFeilmelding = async (res: Response, standard: string): Promise<string> => {
    try {
        const data = await res.json()
        return typeof data?.error === 'string' ? data.error : standard
    } catch {
        return standard
    }
}

export async function toggleBoterBetalt(botIder: string[]) {
    try {
        const res = await fetch('/api/boter/betal', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ botIder }),
        })
        if (!res.ok) {
            throw new Error('Feil ved markering av bøter som betalt')
        }
        return await res.json()
    } catch (error) {
        console.error(error)
        throw new Error('Kunne ikke markere bøter som betalt')
    }
}

export type BotEndringer = {
    forseelseId: number
    belop: number
    dato: string
    kommentar: string | null
    erBetalt: boolean
}

export async function oppdaterBot(botId: number, endringer: BotEndringer): Promise<Bot> {
    const res = await fetch('/api/boter', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, ...endringer }),
    })
    if (!res.ok) {
        throw new Error(await hentFeilmelding(res, 'Kunne ikke oppdatere boten.'))
    }
    return (await res.json()).bot
}

export async function slettBot(botId: number): Promise<void> {
    const res = await fetch(`/api/boter?bot_id=${botId}`, { method: 'DELETE' })
    if (!res.ok) {
        throw new Error(await hentFeilmelding(res, 'Kunne ikke slette boten.'))
    }
}
