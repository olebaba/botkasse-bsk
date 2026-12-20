import React, { useMemo, useCallback, useState } from 'react'
import {
    beregnBelopForSesongvalg,
    beregnSumBetaltForSesong,
    beregnSumMaaBetalesForSesong,
    beregnSumNyeBoterForSesong,
    beregnSumForSesong,
    hentTilgjengeligeSesonger,
    filtrerBoterForSesong,
    filtrerBoterForSpesifikkSesong,
    hentSesongTekst,
} from '@/lib/botBeregning'
import { ListBoter } from '@/komponenter/boter/ListBoter'
import { Knapp } from '@/komponenter/ui/Knapp'
import { Select } from '@/komponenter/ui/Select'
import Header from '@/komponenter/ui/Header'
import MetrikkBoks from '@/komponenter/ui/MetrikkBoks'
import type { Spiller } from '@/lib/spillereService'
import type { Forseelse } from '@/app/api/boter/typer/route'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'
import dayjs from '@/lib/dayjs.ts'
import type { User } from 'lucia'
import Sjerneikon from '@/ikoner/Sjerneikon'
import AlertBanner, { AlertTypes } from '@/komponenter/ui/AlertBanner.tsx'
import { formaterBelop } from '@/lib/formaterBelop.ts'

interface SpillerKortProps {
    spiller: Spiller
    cardRef: (el: HTMLDivElement | null) => void
    merInfoOpen: boolean
    setMerInfoSpiller: (s: Spiller | undefined) => void
    setSpillerVipps: (spillerInfo: { spiller: Spiller; valgtSesong: string }) => void
    forseelser: Forseelse[]
    visAlleSesonger: boolean
    erFavoritt: boolean
    settFavorittSpiller: (spillerId: string | null) => void
    erEgenSpiller: boolean
    bruker?: User
    favorittSpillerId: string | null
    onBotOppdatert?: (bot: Bot) => void
    onBotSlettet?: (botId: string) => void
}

const SpillerKort: React.FC<SpillerKortProps> = ({
    spiller,
    cardRef,
    merInfoOpen,
    setMerInfoSpiller,
    setSpillerVipps,
    forseelser,
    visAlleSesonger,
    erFavoritt,
    settFavorittSpiller,
    erEgenSpiller,
    bruker,
    favorittSpillerId,
    onBotOppdatert,
    onBotSlettet,
}) => {
    const [valgtSesong, setValgtSesong] = useState<string>('')

    // Synkroniser valgtSesong med visAlleSesonger under rendering, ikke i en effekt
    const [forrigeVisAlleSesonger, setForrigeVisAlleSesonger] = useState(visAlleSesonger)
    if (visAlleSesonger !== forrigeVisAlleSesonger) {
        setForrigeVisAlleSesonger(visAlleSesonger)
        setValgtSesong(visAlleSesonger ? 'alle' : '')
    }

    const tilgjengeligeSesonger = useMemo(() => {
        return hentTilgjengeligeSesonger(spiller.boter || [])
    }, [spiller.boter])

    const botStatistikk = useMemo(() => {
        const boter = spiller.boter
        if (!boter) return { maaBetales: 0, nyeBoter: 0, alleBetalt: false, sumAlle: 0, sumBetalt: 0, antallBoter: 0 }

        const maaBetales = beregnSumMaaBetalesForSesong(boter, visAlleSesonger)
        const filtrerteBoter = filtrerBoterForSesong(boter, visAlleSesonger)

        return {
            maaBetales,
            nyeBoter: beregnSumNyeBoterForSesong(boter, visAlleSesonger),
            alleBetalt: maaBetales === 0,
            sumAlle: beregnSumForSesong(boter, visAlleSesonger),
            sumBetalt: beregnSumBetaltForSesong(boter, visAlleSesonger),
            antallBoter: filtrerteBoter.length,
        }
    }, [spiller.boter, visAlleSesonger])

    const sesongStatistikk = useMemo(() => {
        if (!spiller.boter) return { sumAlle: 0, sumBetalt: 0, antallBoter: 0 }

        let filtrerteBoter = spiller.boter

        if (visAlleSesonger || valgtSesong === 'alle') {
            // Vis alle sesonger
        } else if (valgtSesong === '') {
            // Vis gjeldende sesong (default)
            const gjeldendeSesong = hentSesongTekst()
            filtrerteBoter = filtrerBoterForSpesifikkSesong(spiller.boter, gjeldendeSesong)
        } else {
            filtrerteBoter = filtrerBoterForSpesifikkSesong(spiller.boter, valgtSesong)
        }

        return {
            sumAlle: filtrerteBoter.reduce((sum, bot) => sum + Number(bot.belop), 0),
            sumBetalt: filtrerteBoter.filter((bot) => bot.erBetalt).reduce((sum, bot) => sum + Number(bot.belop), 0),
            antallBoter: filtrerteBoter.length,
        }
    }, [spiller.boter, valgtSesong, visAlleSesonger])

    const belopTilBetaling = useMemo(() => {
        return beregnBelopForSesongvalg(spiller.boter || [], visAlleSesonger, valgtSesong)
    }, [spiller.boter, visAlleSesonger, valgtSesong])

    const getKortKlasser = useCallback(() => {
        const base =
            'bg-white rounded-xl shadow-xs border border-slate-200 border-l-4 p-4 flex flex-col gap-2 transition-shadow duration-200'
        const statusKant = botStatistikk.alleBetalt ? 'border-l-green-600' : 'border-l-red-500'
        const ring = merInfoOpen
            ? 'ring-2 ring-slate-900'
            : erEgenSpiller || erFavoritt
              ? 'ring-1 ring-yellow-400 hover:shadow-sm'
              : 'hover:shadow-sm'

        return `${base} ${statusKant} ${ring}`
    }, [botStatistikk.alleBetalt, merInfoOpen, erFavoritt, erEgenSpiller])

    const handleToggleInfo = useCallback(() => {
        setMerInfoSpiller(merInfoOpen ? undefined : spiller)
    }, [merInfoOpen, setMerInfoSpiller, spiller])

    const handleVippsBetaling = useCallback(
        (e?: React.MouseEvent) => {
            e?.stopPropagation()
            setSpillerVipps({ spiller, valgtSesong })
        },
        [setSpillerVipps, spiller, valgtSesong],
    )

    const handleToggleFavoritt = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation()
            settFavorittSpiller(erFavoritt ? null : spiller.id)
        },
        [erFavoritt, settFavorittSpiller, spiller.id],
    )

    const denneMaaneden = dayjs().format('MMMM')
    const nesteMaaned = dayjs().startOf('month').add(1, 'month').format('MMMM')

    // lokal melding for å vise resultat fra child
    const [melding, setMelding] = useState<{ tekst: string; type: AlertTypes } | null>(null)

    const visResultat = (tekst: string, type: AlertTypes) => {
        setMelding({ tekst, type })
    }

    const lukkMelding = () => setMelding(null)

    const visSjerne = useMemo(() => {
        if (bruker && bruker.type !== 'gjest') {
            return erEgenSpiller
        }
        return erFavoritt || !favorittSpillerId
    }, [bruker, erEgenSpiller, erFavoritt, favorittSpillerId])

    return (
        <div ref={cardRef} className={getKortKlasser()}>
            <div
                className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between cursor-pointer"
                onClick={handleToggleInfo}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleToggleInfo()
                    }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={merInfoOpen}
                aria-expanded={merInfoOpen}
            >
                <div className="flex flex-col md:flex-row md:items-center md:gap-4 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Header size="small" text={spiller.navn} as="h3" className="mb-0" />
                        {visSjerne && (
                            <>
                                {erEgenSpiller ? (
                                    <span
                                        title="Din spiller"
                                        aria-label="Din spiller"
                                        className="inline-flex items-center gap-1 rounded-full bg-yellow-100 border border-yellow-300 px-2 py-0.5 text-xs font-semibold text-slate-900"
                                    >
                                        <Sjerneikon type="egen" />
                                        <span>Deg</span>
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleToggleFavoritt}
                                        className="min-h-11 min-w-11 inline-flex items-center justify-center hover:scale-110 transition-all duration-200 hover:bg-yellow-100 rounded-full border border-transparent hover:border-yellow-300 focus:outline-hidden focus:ring-2 focus:ring-yellow-300"
                                        title={erFavoritt ? 'Fjern fra favoritter' : 'Legg til som favoritt'}
                                        aria-label={erFavoritt ? 'Fjern fra favoritter' : 'Legg til som favoritt'}
                                    >
                                        <Sjerneikon type={erFavoritt ? 'favoritt' : 'tom'} />
                                    </button>
                                )}
                            </>
                        )}
                        <span className="inline-flex items-baseline gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 whitespace-nowrap">
                            <span className="text-xs font-semibold text-slate-800 tabular-nums">
                                {formaterBelop(botStatistikk.sumAlle)}
                            </span>
                            <span className="text-xs text-slate-600">
                                {visAlleSesonger ? 'betalt alle sesonger' : 'betalt denne sesongen'}
                            </span>
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 md:mt-0 md:ml-auto md:w-72 lg:w-80 shrink-0">
                        <MetrikkBoks
                            verdi={botStatistikk.maaBetales}
                            enhet="kr"
                            tekst={`Frist 15. ${denneMaaneden}`}
                            farge={botStatistikk.maaBetales > 0 ? 'red' : 'green'}
                        />
                        <MetrikkBoks
                            verdi={botStatistikk.nyeBoter}
                            enhet="kr"
                            tekst={`Frist 15. ${nesteMaaned}`}
                            farge={botStatistikk.nyeBoter > 0 ? 'blue' : 'gray'}
                        />
                    </div>
                </div>
                <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-gray-100 text-gray-700 font-medium text-xs px-3 py-2 mt-2 md:mt-0 md:ml-2 md:w-32 shrink-0"
                >
                    {merInfoOpen ? 'Skjul' : 'Trykk for mer info'}
                </span>
            </div>

            {merInfoOpen && (
                <div
                    className="mt-2 pt-3 border-t border-slate-200 bg-slate-50/70 rounded-lg p-3"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="mb-2 space-y-3">
                        <div className="flex items-center gap-2">
                            <label htmlFor={`sesong-${spiller.id}`} className="font-medium text-sm shrink-0">
                                Vis sesong:
                            </label>
                            <Select
                                id={`sesong-${spiller.id}`}
                                value={valgtSesong}
                                onChange={(e) => setValgtSesong(e.target.value)}
                                className="flex-1"
                            >
                                <option value="">Gjeldende sesong</option>
                                <option value="alle">Alle sesonger</option>
                                {tilgjengeligeSesonger.map((sesong) => (
                                    <option key={sesong} value={sesong}>
                                        {sesong} {sesong === hentSesongTekst() ? '(gjeldende)' : ''}
                                    </option>
                                ))}
                            </Select>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-slate-200">
                            <h4 className="font-semibold text-slate-800 mb-3 text-center">
                                {valgtSesong === 'alle'
                                    ? 'Statistikk for alle sesonger'
                                    : valgtSesong === ''
                                      ? `Statistikk for ${hentSesongTekst()} (gjeldende)`
                                      : `Statistikk for ${valgtSesong}`}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <MetrikkBoks verdi={sesongStatistikk.antallBoter} tekst="Antall bøter" farge="blue" />
                                <MetrikkBoks verdi={sesongStatistikk.sumAlle} tekst="Sum bøter (kr)" farge="red" />
                                <MetrikkBoks verdi={sesongStatistikk.sumBetalt} tekst="Betalt (kr)" farge="green" />
                            </div>
                        </div>
                    </div>

                    <div
                        className={`flex items-center justify-center gap-4 flex-wrap my-4 rounded-lg border px-4 py-3 bg-white ${
                            belopTilBetaling > 0 ? 'border-red-200' : 'border-emerald-200'
                        }`}
                    >
                        <div className="text-center">
                            <div
                                className={`text-xl sm:text-2xl font-bold whitespace-nowrap leading-tight tabular-nums ${
                                    belopTilBetaling > 0 ? 'text-red-600' : 'text-green-700'
                                }`}
                            >
                                {formaterBelop(belopTilBetaling)}
                            </div>
                            <div className="text-xs text-slate-600 leading-tight">Frist 15. {denneMaaneden}</div>
                        </div>
                        <Knapp
                            variant="vipps"
                            className="px-4 py-2 font-semibold shadow-xs"
                            onClick={handleVippsBetaling}
                            tekst="Betal bøter i Vipps"
                        />
                    </div>

                    <ListBoter
                        forseelser={forseelser}
                        erBotsjef={bruker?.type == 'admin'}
                        spiller={spiller}
                        visResultatAction={visResultat}
                        visAlleSesonger={visAlleSesonger}
                        valgtSesong={valgtSesong === 'alle' ? '' : valgtSesong}
                        onBotOppdatert={onBotOppdatert}
                        onBotSlettet={onBotSlettet}
                    />
                    {melding && (
                        <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                            <AlertBanner message={melding.tekst} type={melding.type} onClose={lukkMelding} />
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default SpillerKort
