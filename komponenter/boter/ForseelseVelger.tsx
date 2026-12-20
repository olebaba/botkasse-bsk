'use client'

import React, { useMemo, useState } from 'react'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'
import {
    filtrerForseelser,
    hentAntallForForseelse,
    sorterForseelser,
    splittForseelseNavn,
} from '@/lib/forseelseSortering.ts'
import { formaterBelop } from '@/lib/formaterBelop.ts'

const STANDARD_ANTALL_SYNLIGE = 5

interface ForseelseVelgerProps {
    forseelser: Forseelse[]
    antallPerForseelse?: Record<string, number>
    valgtForseelseId: string
    erKampdag: boolean
    onVelgForseelse: (forseelse: Forseelse) => void
}

const ForseelseVelger = ({
    forseelser,
    antallPerForseelse,
    valgtForseelseId,
    erKampdag,
    onVelgForseelse,
}: ForseelseVelgerProps) => {
    const [sokeTerm, setSokeTerm] = useState('')
    const [visAlle, setVisAlle] = useState(false)

    const sorterteForseelser = useMemo(
        () => sorterForseelser(forseelser, antallPerForseelse),
        [forseelser, antallPerForseelse],
    )

    const filtrerteForseelser = useMemo(
        () => filtrerForseelser(sorterteForseelser, sokeTerm),
        [sorterteForseelser, sokeTerm],
    )

    const erSoker = sokeTerm.trim().length > 0
    const skalBegrense = !erSoker && !visAlle && filtrerteForseelser.length > STANDARD_ANTALL_SYNLIGE

    const synligeForseelser = useMemo(() => {
        if (!skalBegrense) return filtrerteForseelser

        const topp = filtrerteForseelser.slice(0, STANDARD_ANTALL_SYNLIGE)
        if (!valgtForseelseId) return topp

        const valgtAlleredeSynlig = topp.some((f) => String(f.id) === String(valgtForseelseId))
        if (valgtAlleredeSynlig) return topp

        const valgt = filtrerteForseelser.find((f) => String(f.id) === String(valgtForseelseId))
        return valgt ? [...topp, valgt] : topp
    }, [filtrerteForseelser, skalBegrense, valgtForseelseId])

    const harBrukteForseelser = useMemo(
        () => sorterteForseelser.some((f) => hentAntallForForseelse(f, antallPerForseelse) > 0),
        [sorterteForseelser, antallPerForseelse],
    )

    return (
        <div id="forseelse" className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
                <span id="forseelse-label" className="text-base font-semibold text-bsk-marine">
                    Type forseelse
                </span>
                {harBrukteForseelser && <span className="text-xs text-slate-500">Mest brukt øverst</span>}
            </div>

            {forseelser.length > 0 && (
                <div className="relative">
                    <svg
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                        />
                    </svg>
                    <input
                        type="search"
                        value={sokeTerm}
                        onChange={(e) => setSokeTerm(e.target.value)}
                        placeholder="Søk etter forseelse..."
                        aria-label="Søk etter forseelse"
                        className="w-full min-h-11 rounded-lg border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-bsk-bla focus:outline-hidden focus:ring-2 focus:ring-bsk-bla/25 transition-colors motion-reduce:transition-none"
                    />
                    {sokeTerm && (
                        <button
                            type="button"
                            onClick={() => setSokeTerm('')}
                            aria-label="Tøm søk"
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bsk-bla"
                        >
                            ✕
                        </button>
                    )}
                </div>
            )}

            {synligeForseelser.length > 0 ? (
                <div role="radiogroup" aria-labelledby="forseelse-label" className="space-y-2">
                    {synligeForseelser.map((forseelse) => {
                        const erValgt = String(forseelse.id) === String(valgtForseelseId)
                        const { emoji, tittel } = splittForseelseNavn(forseelse.navn)
                        const antall = hentAntallForForseelse(forseelse, antallPerForseelse)
                        const basisBelop = Number(forseelse.beløp) || 0
                        const effektivtBelop = erKampdag ? basisBelop * 2 : basisBelop

                        return (
                            <button
                                key={forseelse.id}
                                type="button"
                                role="radio"
                                aria-checked={erValgt}
                                onClick={() => onVelgForseelse(forseelse)}
                                className={`w-full min-h-11 flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors motion-reduce:transition-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bsk-bla focus-visible:ring-offset-1 ${
                                    erValgt
                                        ? 'border-bsk-bla bg-blue-50/70 ring-1 ring-bsk-bla'
                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80'
                                }`}
                            >
                                {emoji && (
                                    <span
                                        aria-hidden="true"
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg ${
                                            erValgt ? 'bg-bsk-gul/50' : 'bg-slate-100'
                                        }`}
                                    >
                                        {emoji}
                                    </span>
                                )}

                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                                        {tittel}
                                    </span>
                                    {forseelse.beskrivelse && (
                                        <span className="block text-xs text-slate-600 line-clamp-1 mt-0.5">
                                            {forseelse.beskrivelse}
                                        </span>
                                    )}
                                </span>

                                <span className="flex shrink-0 items-center gap-2.5">
                                    <span className="text-right">
                                        <span
                                            className={`block text-sm sm:text-base font-bold tabular-nums ${
                                                erKampdag ? 'text-bsk-bla' : 'text-bsk-marine'
                                            }`}
                                        >
                                            {formaterBelop(Math.round(effektivtBelop))}
                                        </span>
                                        {antall > 0 && (
                                            <span className="block text-xs text-slate-500 tabular-nums">
                                                {antall} gitt
                                            </span>
                                        )}
                                    </span>

                                    <span
                                        aria-hidden="true"
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                                            erValgt
                                                ? 'border-bsk-bla bg-bsk-bla text-white'
                                                : 'border-slate-300 bg-white text-transparent'
                                        }`}
                                    >
                                        ✓
                                    </span>
                                </span>
                            </button>
                        )
                    })}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center space-y-2">
                    <p className="text-sm text-slate-600">
                        {erSoker ? `Ingen forseelser matcher «${sokeTerm.trim()}».` : 'Ingen forseelser tilgjengelig.'}
                    </p>
                    {erSoker && (
                        <button
                            type="button"
                            onClick={() => setSokeTerm('')}
                            className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-bsk-bla hover:bg-blue-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bsk-bla"
                        >
                            Vis alle forseelser
                        </button>
                    )}
                </div>
            )}

            {!erSoker && filtrerteForseelser.length > STANDARD_ANTALL_SYNLIGE && (
                <button
                    type="button"
                    onClick={() => setVisAlle((forrige) => !forrige)}
                    className="w-full min-h-11 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-bsk-marine hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bsk-bla"
                >
                    {visAlle ? 'Vis færre forseelser' : `Vis alle forseelser (${filtrerteForseelser.length})`}
                </button>
            )}
        </div>
    )
}

export default ForseelseVelger
