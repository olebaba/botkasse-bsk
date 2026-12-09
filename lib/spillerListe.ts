import type { Spiller } from '@/lib/spillereService.ts'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'

export const leggTilSpillerIListe = (spillere: Spiller[], ny: Spiller): Spiller[] => {
    if (spillere.some((spiller) => spiller.id === ny.id)) {
        return spillere
    }
    return [...spillere, ny]
}

export const oppdaterSpillerIListe = (spillere: Spiller[], gammelId: string, oppdatert: Spiller): Spiller[] =>
    spillere.map((gammel) =>
        gammel.id === gammelId
            ? {
                  ...gammel,
                  id: oppdatert.id,
                  draktnummer: oppdatert.draktnummer,
                  navn: oppdatert.navn,
                  visNavn: oppdatert.visNavn,
                  boter: gammel.boter.map((bot) => ({ ...bot, spillerId: oppdatert.id })),
              }
            : gammel,
    )

export const fjernSpillerFraListe = (spillere: Spiller[], spillerId: string): Spiller[] =>
    spillere.filter((spiller) => spiller.id !== spillerId)

export const oppdaterBotISpillere = (spillere: Spiller[], oppdatertBot: Bot): Spiller[] =>
    spillere.map((spiller) => {
        if (!spiller.boter.some((bot) => bot.id === oppdatertBot.id)) {
            return spiller
        }
        return {
            ...spiller,
            boter: spiller.boter.map((bot) => (bot.id === oppdatertBot.id ? oppdatertBot : bot)),
        }
    })

export const fjernBotFraSpillere = (spillere: Spiller[], botId: string): Spiller[] =>
    spillere.map((spiller) => {
        if (!spiller.boter.some((bot) => bot.id === botId)) {
            return spiller
        }
        return {
            ...spiller,
            boter: spiller.boter.filter((bot) => bot.id !== botId),
        }
    })
