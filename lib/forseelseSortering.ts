import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import type { Spiller } from '@/lib/spillereService.ts'

const EMOJI_MONSTER = /\p{Extended_Pictographic}/u

export const splittForseelseNavn = (navn: string): { emoji: string; tittel: string } => {
    const trimmet = navn.trim()
    const mellomromIndeks = trimmet.indexOf(' ')
    if (mellomromIndeks <= 0) {
        return { emoji: '', tittel: trimmet }
    }

    const forsteDel = trimmet.slice(0, mellomromIndeks)
    if (!EMOJI_MONSTER.test(forsteDel)) {
        return { emoji: '', tittel: trimmet }
    }

    return {
        emoji: forsteDel,
        tittel: trimmet.slice(mellomromIndeks + 1).trim(),
    }
}

export const beregnAntallPerForseelse = (spillere: Spiller[]): Record<string, number> => {
    const telling: Record<string, number> = {}
    for (const spiller of spillere) {
        for (const bot of spiller.boter ?? []) {
            const id = String(bot.forseelseId)
            telling[id] = (telling[id] ?? 0) + 1
        }
    }
    return telling
}

export const hentAntallForForseelse = (forseelse: Forseelse, antallPerForseelse?: Record<string, number>): number => {
    if (typeof forseelse.antallBoter === 'number' && Number.isFinite(forseelse.antallBoter)) {
        return Math.max(0, forseelse.antallBoter)
    }
    return antallPerForseelse?.[String(forseelse.id)] ?? 0
}

export const sorterForseelser = (forseelser: Forseelse[], antallPerForseelse?: Record<string, number>): Forseelse[] => {
    return [...forseelser].sort((a, b) => {
        const antallForskjell =
            hentAntallForForseelse(b, antallPerForseelse) - hentAntallForForseelse(a, antallPerForseelse)
        if (antallForskjell !== 0) {
            return antallForskjell
        }

        const tittelA = splittForseelseNavn(a.navn).tittel
        const tittelB = splittForseelseNavn(b.navn).tittel
        return tittelA.localeCompare(tittelB, 'nb')
    })
}

export const filtrerForseelser = (forseelser: Forseelse[], sokeTerm: string): Forseelse[] => {
    const sok = sokeTerm.trim().toLowerCase()
    if (!sok) return forseelser

    return forseelser.filter(
        (forseelse) =>
            forseelse.navn.toLowerCase().includes(sok) ||
            (forseelse.beskrivelse ?? '').toLowerCase().includes(sok) ||
            String(forseelse.beløp).includes(sok),
    )
}
