import React, { useState } from 'react'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import dayjs from '@/lib/dayjs.ts'
import { oppdaterBot, slettBot } from '@/lib/botService.ts'
import { validerBotOppdatering } from '@/lib/botValidering.ts'

type Props = {
    bot: Bot
    forseelser: Forseelse[]
    onBotOppdatert: (bot: Bot) => void
    onBotSlettet: (botId: string) => void
    onLukk: () => void
}

const tilFeilmelding = (error: unknown) =>
    error instanceof Error ? error.message : 'Noe gikk galt, prøv igjen senere.'

export const useBotRedigering = ({ bot, forseelser, onBotOppdatert, onBotSlettet, onLukk }: Props) => {
    const [forseelseId, setForseelseId] = useState(String(bot.forseelseId))
    const [belop, setBelop] = useState(String(bot.belop))
    const [dato, setDato] = useState(() => dayjs(bot.dato).format('YYYY-MM-DD'))
    const [kommentar, setKommentar] = useState(bot.kommentar ?? '')
    const [erBetalt, setErBetalt] = useState(Boolean(bot.erBetalt))
    const [lagrer, setLagrer] = useState(false)
    const [visSlettBekreftelse, setVisSlettBekreftelse] = useState(false)
    const [feilmelding, setFeilmelding] = useState<string | null>(null)

    const velgForseelse = (nyForseelseId: string) => {
        setForseelseId(nyForseelseId)
        const valgtForseelse = forseelser.find((f) => String(f.id) === nyForseelseId)
        if (valgtForseelse) {
            setBelop(String(Math.round(Number(valgtForseelse.beløp))))
        }
    }

    const handleLagre = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (lagrer || visSlettBekreftelse) return

        const resultat = validerBotOppdatering({
            botId: Number(bot.id),
            forseelseId: forseelseId.trim() === '' ? NaN : Number(forseelseId),
            belop: belop.trim() === '' ? NaN : Number(belop),
            dato,
            kommentar,
            erBetalt,
        })

        if (!resultat.ok) {
            setFeilmelding(resultat.feil)
            return
        }

        setLagrer(true)
        setFeilmelding(null)
        try {
            const { botId, ...endringer } = resultat.verdi
            const oppdatert = await oppdaterBot(botId, endringer)
            onBotOppdatert(oppdatert)
            onLukk()
        } catch (error) {
            setFeilmelding(tilFeilmelding(error))
        } finally {
            setLagrer(false)
        }
    }

    const handleSlett = async () => {
        if (lagrer) return

        setLagrer(true)
        setFeilmelding(null)
        try {
            await slettBot(Number(bot.id))
            onBotSlettet(bot.id)
            onLukk()
        } catch (error) {
            setFeilmelding(tilFeilmelding(error))
            setVisSlettBekreftelse(false)
        } finally {
            setLagrer(false)
        }
    }

    return {
        forseelseId,
        belop,
        dato,
        kommentar,
        erBetalt,
        lagrer,
        visSlettBekreftelse,
        feilmelding,
        velgForseelse,
        setBelop,
        setDato,
        setKommentar,
        setErBetalt,
        setVisSlettBekreftelse,
        handleLagre,
        handleSlett,
    }
}
