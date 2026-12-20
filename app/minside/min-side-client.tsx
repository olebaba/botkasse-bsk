'use client'
import Header from '@/komponenter/ui/Header.tsx'
import { MinSideInfo } from '@/app/minside/min-side-info.tsx'
import { Knapp } from '@/komponenter/ui/Knapp.tsx'
import { useSpillerInfo } from '@/hooks/useSpillerInfo.ts'
import Loading from '@/app/loading.tsx'
import ios_share from '@/ikoner/ios-share.svg'
import add_to_home_chrome from '@/ikoner/add-to-home-screen-chrome.svg'
import Image from 'next/image'
import Link from 'next/link'

const hentInitialer = (spillerNavn?: string) => {
    if (spillerNavn && spillerNavn.trim().length > 0) {
        return spillerNavn
            .split(' ')
            .map((navn) => navn[0])
            .join('')
            .toUpperCase()
    }
    return 'B'
}

export interface MinSideClientProps {
    brukerId: string
    brukernavn: string
    erGjest: boolean
    logoutAction: () => Promise<void>
}

const LagreSomAppSeksjon = () => (
    <div className="bg-slate-50 rounded-xl shadow-xs p-6 border border-slate-200">
        <Header size="medium" className="mb-2" text="Lagre siden som app!" />
        <Header size="small" className="mb-1" text="For iOS:" />
        <div className="flex items-center gap-2 mb-2">
            <span>1. Trykk på del</span>
            <Image alt="ios dele ikon" src={ios_share} />
        </div>
        <span>2. Velg Legg til på hjemskjerm</span>
        <Header className="mt-4 mb-1" size="small" text="For Android:" />
        <span>1. Trykk ⋮ øverst til høyre</span>
        <div className="flex items-center gap-2 mt-1">
            <span>2. Velg Legg til på startsiden</span>
            <Image alt="Legg til på startsiden ikon" src={add_to_home_chrome} />
        </div>
    </div>
)

const OpprettBrukerSeksjon = () => (
    <div className="bg-slate-50 rounded-xl shadow-xs p-6 border border-slate-200">
        <Header size="medium" className="mb-3" text="Opprett bruker" />
        <p className="text-slate-700 mb-4 text-sm leading-relaxed">
            Som registrert bruker får du lettere tilgang til dine egne bøter og kan oppdatere informasjon din.
        </p>
        <Link href="/signup">
            <Knapp
                tekst="Registrer deg her"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors duration-200"
            />
        </Link>
    </div>
)

export const MinSideClient = ({ brukerId, brukernavn, erGjest, logoutAction }: MinSideClientProps) => {
    const { spillerInfo, loading } = useSpillerInfo(!erGjest ? brukerId : '')

    if (loading && !erGjest) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loading />
            </div>
        )
    }

    const initialer = hentInitialer(spillerInfo?.navn)

    return (
        <div className="min-h-screen flex items-start justify-center">
            <div className="container mx-auto p-4 mt-24 max-w-lg">
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 flex flex-col items-center">
                    {!erGjest && (
                        <div className="w-20 h-20 rounded-full bg-slate-900 text-yellow-300 flex items-center justify-center text-3xl font-bold shadow-xs mb-4">
                            {initialer}
                        </div>
                    )}
                    <Header className="mb-4 text-center" size="large" text={erGjest ? 'Gjestebruker' : 'Min side'} />
                    <div className="w-full mb-6 space-y-6">
                        {erGjest ? (
                            <>
                                <OpprettBrukerSeksjon />
                                <LagreSomAppSeksjon />
                            </>
                        ) : (
                            <MinSideInfo brukerId={brukerId} brukernavn={brukernavn} spillerInfo={spillerInfo} />
                        )}
                    </div>
                    {!erGjest && <div className="w-full border-t border-slate-200 my-6" />}
                    {!erGjest && (
                        <form action={logoutAction} className="w-full">
                            <Knapp
                                tekst="Logg ut"
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors duration-200"
                            />
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
