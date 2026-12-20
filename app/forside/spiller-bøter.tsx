'use client'
import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { type Spiller } from '@/lib/spillereService.ts'
import Loading from '@/app/loading.tsx'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'
import SpillerKort from './SpillerKort'
import { useNavbarHeight } from '@/hooks/useNavbarHeight'
import { useScrollToCard } from '@/hooks/useScrollToCard'
import { hentSesongTekst } from '@/lib/botBeregning'
import { sorterSpillere, type Sortering, type Retning } from '@/lib/spillerSortering'
import type { User } from 'lucia'

interface SpillerBøterProps {
    spillere: Spiller[]
    forseelser: Forseelse[]
    bruker?: User
    favorittSpillerId: string | null
    settFavorittSpiller: (spillerId: string | null) => void
    erFavoritt: (spillerId: string) => boolean
    setVippsDialog: (vippsInfo: { spiller: Spiller; valgtSesong: string }) => void
    onBotOppdatert?: (bot: Bot) => void
    onBotSlettet?: (botId: string) => void
}

const sorteringsvalg = [
    { verdi: 'alfabetisk', tekst: 'Alfabetisk (A-Å)' },
    { verdi: 'antall', tekst: 'Antall bøter' },
    { verdi: 'sum', tekst: 'Total sum bøter' },
    { verdi: 'sumMaaBetales', tekst: 'Beløp som må betales' },
    { verdi: 'sumNyeBoter', tekst: 'Nye bøter denne måneden' },
]

export default function SpillerBøter({
    spillere,
    forseelser,
    bruker,
    favorittSpillerId,
    settFavorittSpiller,
    erFavoritt,
    setVippsDialog,
    onBotOppdatert,
    onBotSlettet,
}: SpillerBøterProps) {
    const [merInfoSpiller, setMerInfoSpiller] = useState<Spiller | undefined>(undefined)
    const [visAlleSesonger, setVisAlleSesonger] = useState(false)
    const [sortering, setSortering] = useState<Sortering>('sum')
    const [retning, setRetning] = useState<Retning>('synkende')
    const navbarHeight = useNavbarHeight()

    const sesongTekst = useMemo(() => {
        return hentSesongTekst()
    }, [])

    const getKnappKlasser = useCallback((erAktiv: boolean) => {
        const base =
            'min-h-11 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-center leading-tight cursor-pointer'
        const variant = erAktiv
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
        return `${base} ${variant}`
    }, [])

    const filtrerteSpillere: Spiller[] = visAlleSesonger ? spillere : spillere.filter((spiller) => spiller.visNavn)

    const sorterteSpillere = useMemo(() => {
        return sorterSpillere(filtrerteSpillere, sortering, retning, visAlleSesonger)
    }, [filtrerteSpillere, sortering, retning, visAlleSesonger])

    const { cardRefs, scrollToSpiller } = useScrollToCard(sorterteSpillere, navbarHeight)

    useEffect(() => {
        if (merInfoSpiller && cardRefs.current.length > 0) {
            scrollToSpiller(merInfoSpiller)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [merInfoSpiller, scrollToSpiller])

    const handleSorteringChange = (nySortering: Sortering) => {
        setSortering(nySortering)
        // Sett synkende som standard for numeriske verdier (høyeste først)
        if (
            nySortering === 'antall' ||
            nySortering === 'sum' ||
            nySortering === 'sumMaaBetales' ||
            nySortering === 'sumNyeBoter'
        ) {
            setRetning('synkende')
        } else {
            // Alfabetisk sortering bruker stigende som standard
            setRetning('stigende')
        }
    }

    if (spillere.length === 0) return <Loading />

    return (
        <>
            <div className="mb-4 flex flex-col gap-3">
                <div
                    className="grid grid-cols-2 rounded-xl bg-slate-200/80 p-1 gap-1"
                    role="group"
                    aria-label="Sesongvalg"
                >
                    <button
                        className={getKnappKlasser(!visAlleSesonger)}
                        onClick={() => setVisAlleSesonger(false)}
                        type="button"
                        aria-pressed={!visAlleSesonger}
                    >
                        Gjeldende sesong {sesongTekst}
                    </button>
                    <button
                        className={getKnappKlasser(visAlleSesonger)}
                        onClick={() => setVisAlleSesonger(true)}
                        type="button"
                        aria-pressed={visAlleSesonger}
                    >
                        Alle sesonger
                    </button>
                </div>
                <div className="flex gap-2 items-center">
                    <label htmlFor="sortering" className="text-sm font-medium text-slate-700 shrink-0">
                        Sorter:
                    </label>
                    <select
                        id="sortering"
                        className="flex-1 min-w-0 min-h-11 px-3 py-2 rounded-lg border border-gray-300 bg-white text-base"
                        value={sortering}
                        onChange={(e) => handleSorteringChange(e.target.value as Sortering)}
                    >
                        {sorteringsvalg.map((valg) => (
                            <option key={valg.verdi} value={valg.verdi}>
                                {valg.tekst}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white text-base font-semibold hover:bg-gray-50 transition-colors cursor-pointer shrink-0"
                        onClick={() => setRetning((r) => (r === 'stigende' ? 'synkende' : 'stigende'))}
                        title={retning === 'stigende' ? 'Sorter synkende' : 'Sorter stigende'}
                    >
                        {retning === 'stigende' ? '↑' : '↓'}
                    </button>
                </div>
            </div>

            <p className="text-xs text-gray-600 mb-3">Bøter betales innen 15. måneden etter de ble gitt.</p>

            <div className="space-y-4">
                {sorterteSpillere.map((spiller, idx) => (
                    <SpillerKort
                        key={spiller.id}
                        spiller={spiller}
                        cardRef={(el) => {
                            cardRefs.current[idx] = el
                        }}
                        merInfoOpen={merInfoSpiller?.id === spiller.id}
                        setMerInfoSpiller={setMerInfoSpiller}
                        setSpillerVipps={setVippsDialog}
                        forseelser={forseelser}
                        visAlleSesonger={visAlleSesonger}
                        erFavoritt={erFavoritt(spiller.id)}
                        settFavorittSpiller={settFavorittSpiller}
                        erEgenSpiller={spiller.id === String(bruker?.spiller_id)}
                        bruker={bruker}
                        favorittSpillerId={favorittSpillerId}
                        onBotOppdatert={onBotOppdatert}
                        onBotSlettet={onBotSlettet}
                    />
                ))}
            </div>
        </>
    )
}
