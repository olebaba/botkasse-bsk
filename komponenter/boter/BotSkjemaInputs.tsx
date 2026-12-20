import React from 'react'
import ForseelseVelger from '@/komponenter/boter/ForseelseVelger.tsx'
import { Knapp } from '@/komponenter/ui/Knapp.tsx'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'

interface BotSkjemaInputsProps {
    forseelser: Forseelse[]
    antallPerForseelse?: Record<string, number>
    valgtForseelseId: string
    belop: number
    dato: string
    erKampdag: boolean
    valgteSpillere: string[]
    kommentar: string
    onForseelseEndring: (forseelseId: string, nyttBelop: number) => void
    onBelopEndring: (belop: number) => void
    onDatoEndring: (dato: string) => void
    onKampdagEndring: (erKampdag: boolean) => void
    onKommentarEndring: (kommentar: string) => void
    onLeggTilBoter: () => void
}

const BotSkjemaInputs = ({
    forseelser,
    antallPerForseelse,
    valgtForseelseId,
    belop,
    dato,
    erKampdag,
    valgteSpillere,
    kommentar,
    onForseelseEndring,
    onBelopEndring,
    onDatoEndring,
    onKampdagEndring,
    onKommentarEndring,
    onLeggTilBoter,
}: BotSkjemaInputsProps) => {
    return (
        <div className="mt-4 space-y-6 bg-white p-5 sm:p-6 rounded-lg shadow-xs border border-slate-200">
            <div className="space-y-5">
                <ForseelseVelger
                    forseelser={forseelser}
                    antallPerForseelse={antallPerForseelse}
                    valgtForseelseId={valgtForseelseId}
                    erKampdag={erKampdag}
                    onVelgForseelse={(forseelse) =>
                        onForseelseEndring(String(forseelse.id), Number(forseelse.beløp) || 0)
                    }
                />

                <label
                    htmlFor="kampdag"
                    className={`flex min-h-11 items-center space-x-3 p-4 rounded-lg border cursor-pointer transition-colors motion-reduce:transition-none ${
                        erKampdag
                            ? 'bg-bsk-gul/25 border-bsk-gul-mork'
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                >
                    <input
                        type="checkbox"
                        id="kampdag"
                        checked={erKampdag}
                        onChange={(e) => onKampdagEndring(e.target.checked)}
                        className="w-5 h-5 text-bsk-bla bg-white border-slate-300 rounded-sm focus:ring-bsk-bla focus:ring-2"
                    />
                    <span className="text-slate-800 font-medium">
                        Er kampdag <span className="text-bsk-bla font-semibold">(x2 beløp)</span>
                    </span>
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-slate-700 font-semibold mb-2" htmlFor="beløp">
                            Beløp (NOK)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                id="beløp"
                                value={Number(belop).toFixed(1)}
                                onChange={(e) => onBelopEndring(parseFloat(e.target.value))}
                                className="w-full min-h-11 border border-slate-300 rounded-lg px-4 py-2.5 pr-10 text-base font-semibold tabular-nums focus:outline-hidden focus:ring-2 focus:ring-bsk-bla/25 focus:border-bsk-bla transition-colors motion-reduce:transition-none"
                                min="0"
                                step="0.1"
                            />
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                                kr
                            </span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-slate-700 font-semibold mb-2" htmlFor="dato">
                            Dato
                        </label>
                        <input
                            type="date"
                            id="dato"
                            value={dato}
                            onChange={(e) => onDatoEndring(e.target.value)}
                            className="w-full min-h-11 border border-slate-300 rounded-lg px-4 py-2.5 text-base focus:outline-hidden focus:ring-2 focus:ring-bsk-bla/25 focus:border-bsk-bla transition-colors motion-reduce:transition-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-slate-700 font-semibold mb-2" htmlFor="kommentar">
                        Kommentar
                    </label>
                    <textarea
                        id="kommentar"
                        value={kommentar}
                        onChange={(e) => onKommentarEndring(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 text-base focus:outline-hidden focus:ring-2 focus:ring-bsk-bla/25 focus:border-bsk-bla transition-colors motion-reduce:transition-none"
                        rows={3}
                        placeholder="Skriv en kommentar..."
                    />
                </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
                <Knapp
                    tekst={`Legg til ${valgteSpillere.length} ${valgteSpillere.length === 1 ? 'bot' : 'bøter'}`}
                    onClick={() => {
                        onLeggTilBoter()
                    }}
                    className="min-h-11 w-full sm:w-auto"
                />
            </div>
        </div>
    )
}

export default BotSkjemaInputs
