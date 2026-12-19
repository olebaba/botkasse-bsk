'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import SpillerBøter from '@/app/forside/spiller-bøter.tsx'
import GjesteTilgangModal from '@/app/forside/components/GjesteTilgangModal.tsx'
import AnimertTeller from '@/app/forside/components/AnimertTeller.tsx'
import SpillerKort from '@/app/forside/SpillerKort'
import VippsDialog from '@/komponenter/ui/vippsDialog.tsx'
import { useSpillere } from '@/hooks/useSpillere.ts'
import { useForseelser } from '@/hooks/useForseelser.ts'
import { useUtgifter } from '@/hooks/useUtgifter.ts'
import { useFavorittSpiller } from '@/hooks/useFavorittSpiller'
import Header from '@/komponenter/ui/Header.tsx'
import UtgifterModal from '@/komponenter/boter/UtgifterModal.tsx'
import { beregnSum } from '@/lib/botBeregning.ts'
import { summerUtgifter } from '@/lib/utgiftService.ts'
import { fjernBotFraSpillere, oppdaterBotISpillere } from '@/lib/spillerListe.ts'
import type { User } from 'lucia'
import type { ActionResult } from '@/lib/auth/authConfig.ts'
import type { Spiller } from '@/lib/spillereService'
import type { Bot } from '@/app/api/boter/[spiller_id]/route.ts'

interface ForsideProps {
    bruker?: User
    gjestebrukerAction: (formData: FormData) => Promise<ActionResult>
}

const Forside = ({ bruker, gjestebrukerAction }: ForsideProps) => {
    const { spillere, setSpillereMedBoter, loading: lasterSpillere } = useSpillere(true)
    const { forseelser } = useForseelser()
    const { utgifter, laster: lasterUtgifter, error: utgiftFeil } = useUtgifter()
    const [visUtgifter, setVisUtgifter] = useState(false)
    const { favorittSpillerId, settFavorittSpiller, erFavoritt } = useFavorittSpiller()
    const [prioritertSpillerMerInfo, setPrioritertSpillerMerInfo] = useState(false)
    const [vippsDialog, setVippsDialog] = useState<{ spiller: Spiller; valgtSesong: string } | undefined>(undefined)

    const handleBotOppdatert = (oppdatertBot: Bot) => {
        setSpillereMedBoter((forrige) => oppdaterBotISpillere(forrige, oppdatertBot))
    }

    const handleBotSlettet = (botId: string) => {
        setSpillereMedBoter((forrige) => fjernBotFraSpillere(forrige, botId))
    }

    const favorittSpiller = useMemo(() => {
        if (!favorittSpillerId || spillere.length === 0) return null
        return spillere.find((spiller) => spiller.id === favorittSpillerId) || null
    }, [spillere, favorittSpillerId])

    const egenSpiller = useMemo(() => {
        if (!bruker?.spiller_id || spillere.length === 0) return null
        return spillere.find((spiller) => spiller.id === String(bruker.spiller_id)) || null
    }, [spillere, bruker])

    const prioritertSpiller = useMemo(() => {
        if (bruker && bruker.type !== 'gjest') {
            return egenSpiller
        }
        return favorittSpiller
    }, [bruker, egenSpiller, favorittSpiller])

    const kasseBeregning = useMemo(() => {
        const alleBetalteBoter = spillere.flatMap((s) => s.boter).filter((b) => b.erBetalt)
        const sumBetalteBoter = beregnSum(alleBetalteBoter)
        const totalUtgifter = summerUtgifter(utgifter)
        return sumBetalteBoter - totalUtgifter
    }, [spillere, utgifter])

    const lasterKasseBeregning = lasterSpillere || lasterUtgifter

    if (!bruker) {
        return <GjesteTilgangModal gjestebrukerAction={gjestebrukerAction} />
    }

    return (
        <div className="container mx-auto p-4 mt-28">
            <VippsDialog
                tittel="Betal bøter i vipps"
                spiller={vippsDialog?.spiller}
                setSpiller={(spiller) => setVippsDialog(spiller ? { spiller, valgtSesong: '' } : undefined)}
                visAlleSesonger={false}
                valgtSesong={vippsDialog?.valgtSesong}
            />

            <Header size="large" text="BSK Botkasse" className="mb-6" />

            <section className="bg-slate-900 text-white rounded-2xl p-5 mb-6 border border-slate-800 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-slate-300">Lagkassen</p>
                        <div className="mt-1">
                            <AnimertTeller
                                målVerdi={kasseBeregning}
                                laster={lasterKasseBeregning}
                                className="text-3xl sm:text-4xl font-bold text-yellow-300 tracking-tight"
                            />
                        </div>
                    </div>
                    <span
                        aria-hidden="true"
                        className={`text-2xl ${lasterKasseBeregning ? 'animate-spin-cool' : ''}`}
                    >
                        💰
                    </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setVisUtgifter(true)}
                        className="inline-flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium px-3.5 py-2 transition-colors cursor-pointer"
                    >
                        Se utgifter
                    </button>
                    <Link
                        href="/boter"
                        className="inline-flex items-center justify-center rounded-lg bg-yellow-300 hover:bg-yellow-400 text-slate-900 text-sm font-semibold px-3.5 py-2 transition-colors"
                    >
                        Se bøtesatser
                    </Link>
                </div>
            </section>

            <UtgifterModal
                apen={visUtgifter}
                onClose={() => setVisUtgifter(false)}
                utgifter={utgifter}
                laster={lasterUtgifter}
                error={utgiftFeil}
            />

            {prioritertSpiller && (
                <div className="mb-6">
                    <SpillerKort
                        spiller={prioritertSpiller}
                        cardRef={() => {}}
                        merInfoOpen={prioritertSpillerMerInfo}
                        setMerInfoSpiller={() => setPrioritertSpillerMerInfo((prev) => !prev)}
                        setSpillerVipps={setVippsDialog}
                        forseelser={forseelser}
                        visAlleSesonger={false}
                        erFavoritt={erFavoritt(prioritertSpiller.id)}
                        settFavorittSpiller={settFavorittSpiller}
                        erEgenSpiller={prioritertSpiller.id === String(bruker?.spiller_id)}
                        bruker={bruker}
                        favorittSpillerId={favorittSpillerId}
                        onBotOppdatert={handleBotOppdatert}
                        onBotSlettet={handleBotSlettet}
                    />
                </div>
            )}

            <Header className="mb-4" size="medium" text="Alle spilleres bøter" />

            <SpillerBøter
                spillere={spillere}
                forseelser={forseelser}
                bruker={bruker}
                favorittSpillerId={favorittSpillerId}
                settFavorittSpiller={settFavorittSpiller}
                erFavoritt={erFavoritt}
                setVippsDialog={setVippsDialog}
                onBotOppdatert={handleBotOppdatert}
                onBotSlettet={handleBotSlettet}
            />
        </div>
    )
}

export default Forside
