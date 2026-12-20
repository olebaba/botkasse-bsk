'use client'
import React, { useMemo } from 'react'
import Header from '@/komponenter/ui/Header.tsx'
import AlertBanner from '@/komponenter/ui/AlertBanner.tsx'
import SpillerVelger from '@/komponenter/spillere/SpillerVelger.tsx'
import BotSkjemaInputs from '@/komponenter/boter/BotSkjemaInputs.tsx'
import { useBotSkjema } from '@/hooks/useBotSkjema.ts'
import { beregnAntallPerForseelse } from '@/lib/forseelseSortering.ts'
import type { Spiller } from '@/lib/spillereService.ts'
import type { Forseelse } from '@/app/api/boter/typer/route.ts'

const LeggTilBot = ({ spillere, forseelser }: { spillere: Spiller[]; forseelser: Forseelse[] }) => {
    const {
        valgteSpillere,
        belop,
        dato,
        forseelsesId,
        melding,
        erKampdag,
        kommentar,
        setBelop,
        setDato,
        setKommentar,
        handleErKampdagEndring,
        handleSpillerToggle,
        handleFjernAlle,
        handleForseelseEndring,
        handleLeggTilBoter,
    } = useBotSkjema()

    const antallPerForseelse = useMemo(() => beregnAntallPerForseelse(spillere), [spillere])

    return (
        <div className="p-4">
            <Header size="medium" text="Legg til bot for spillere" />
            <div>
                <SpillerVelger
                    spillere={spillere}
                    valgteSpillere={valgteSpillere}
                    onSpillerToggleAction={handleSpillerToggle}
                    onFjernAlleAction={handleFjernAlle}
                />
                <BotSkjemaInputs
                    forseelser={forseelser}
                    antallPerForseelse={antallPerForseelse}
                    valgtForseelseId={forseelsesId}
                    belop={belop}
                    dato={dato}
                    erKampdag={erKampdag}
                    valgteSpillere={valgteSpillere}
                    kommentar={kommentar}
                    onForseelseEndring={handleForseelseEndring}
                    onBelopEndring={setBelop}
                    onDatoEndring={setDato}
                    onKampdagEndring={handleErKampdagEndring}
                    onKommentarEndring={setKommentar}
                    onLeggTilBoter={handleLeggTilBoter}
                />
            </div>
            {melding && <AlertBanner message={melding.tekst} type={melding.type} />}
        </div>
    )
}

export default LeggTilBot
