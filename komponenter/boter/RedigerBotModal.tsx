'use client'

import React, { useMemo } from 'react'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import EnkelModal from '@/komponenter/ui/EnkelModal.tsx'
import { Select } from '@/komponenter/ui/Select.tsx'
import { Knapp } from '@/komponenter/ui/Knapp.tsx'
import AlertBanner, { AlertTypes } from '@/komponenter/ui/AlertBanner.tsx'
import { useBotRedigering } from '@/hooks/useBotRedigering.ts'
import { MAKS_KOMMENTAR_LENGDE } from '@/lib/botValidering.ts'
import { sorterForseelser } from '@/lib/forseelseSortering.ts'
import { formaterBelop } from '@/lib/formaterBelop.ts'

interface RedigerBotModalProps {
    bot: Bot
    forseelser: Forseelse[]
    onClose: () => void
    onBotOppdatert: (bot: Bot) => void
    onBotSlettet: (botId: string) => void
}

const RedigerBotModal = ({ bot, forseelser, onClose, onBotOppdatert, onBotSlettet }: RedigerBotModalProps) => {
    const {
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
    } = useBotRedigering({
        bot,
        forseelser,
        onBotOppdatert,
        onBotSlettet,
        onLukk: onClose,
    })

    const sorterteForseelser = useMemo(() => sorterForseelser(forseelser), [forseelser])

    const lukkHvisLedig = () => {
        if (!lagrer) {
            onClose()
        }
    }

    return (
        <EnkelModal apen={true} onClose={lukkHvisLedig} tittel="Rediger bot">
            <form onSubmit={handleLagre} className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="rediger-bot-forseelse">
                        Forseelse
                    </label>
                    <Select
                        id="rediger-bot-forseelse"
                        value={forseelseId}
                        onChange={(e) => velgForseelse(e.target.value)}
                        className="w-full px-3 py-2 text-base rounded-lg"
                    >
                        {sorterteForseelser.map((forseelse) => (
                            <option key={forseelse.id} value={String(forseelse.id)}>
                                {forseelse.navn} ({formaterBelop(Math.round(Number(forseelse.beløp)))})
                            </option>
                        ))}
                    </Select>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="rediger-bot-belop">
                        Beløp (kr)
                    </label>
                    <input
                        id="rediger-bot-belop"
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        value={belop}
                        onChange={(e) => setBelop(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="rediger-bot-dato">
                        Dato
                    </label>
                    <input
                        id="rediger-bot-dato"
                        type="date"
                        value={dato}
                        onChange={(e) => setDato(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="rediger-bot-kommentar">
                        Kommentar
                    </label>
                    <textarea
                        id="rediger-bot-kommentar"
                        rows={3}
                        maxLength={MAKS_KOMMENTAR_LENGDE}
                        value={kommentar}
                        onChange={(e) => setKommentar(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Valgfri kommentar..."
                    />
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <input
                        type="checkbox"
                        id="rediger-bot-betalt"
                        checked={erBetalt}
                        onChange={(e) => setErBetalt(e.target.checked)}
                        className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 focus:ring-2"
                    />
                    <label className="text-gray-700 font-medium cursor-pointer" htmlFor="rediger-bot-betalt">
                        Betalt
                    </label>
                </div>

                {feilmelding && <AlertBanner message={feilmelding} type={AlertTypes.ERROR} />}

                {visSlettBekreftelse ? (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-3">
                        <p className="text-sm text-red-800 font-medium">
                            Er du sikker på at du vil slette denne boten? Dette kan ikke angres.
                        </p>
                        <div className="flex justify-end gap-2">
                            <Knapp
                                variant="secondary"
                                tekst="Avbryt"
                                onClick={() => setVisSlettBekreftelse(false)}
                                disabled={lagrer}
                            />
                            <Knapp
                                variant="danger"
                                tekst={lagrer ? 'Sletter...' : 'Bekreft sletting'}
                                onClick={handleSlett}
                                disabled={lagrer}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-gray-200">
                        <Knapp
                            variant="danger"
                            tekst="Slett bot"
                            onClick={() => setVisSlettBekreftelse(true)}
                            disabled={lagrer}
                        />
                        <div className="flex gap-2">
                            <Knapp variant="secondary" tekst="Avbryt" onClick={onClose} disabled={lagrer} />
                            <Knapp type="submit" tekst={lagrer ? 'Lagrer...' : 'Lagre'} disabled={lagrer} />
                        </div>
                    </div>
                )}
            </form>
        </EnkelModal>
    )
}

export default RedigerBotModal
