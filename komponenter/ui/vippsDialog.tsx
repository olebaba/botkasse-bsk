import React, { useEffect, useRef, useState } from 'react'
import { generateVippsUrl } from '@/lib/vipps'
import type { Spiller } from '@/lib/spillereService'
import { Knapp } from '@/komponenter/ui/Knapp.tsx'
import EnkelModal from '@/komponenter/ui/EnkelModal.tsx'
import KopierIkon from '@/komponenter/ui/KopierIkon.tsx'
import { beregnBelopForSesongvalg } from '@/lib/botBeregning.ts'
import { formaterBelop } from '@/lib/formaterBelop.ts'
import dayjs from '@/lib/dayjs.ts'

const kopierTilUtklippstavle = (tekst: string): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        return Promise.resolve(false)
    }

    try {
        return navigator.clipboard
            .writeText(tekst)
            .then(() => true)
            .catch(() => false)
    } catch {
        return Promise.resolve(false)
    }
}

interface DialogProps {
    tittel: string
    spiller?: Spiller
    setSpiller: (spiller: Spiller | undefined) => void
    innhold?: string
    visAlleSesonger?: boolean
    valgtSesong?: string
}

const VippsDialog = ({
    tittel,
    spiller,
    setSpiller,
    innhold,
    visAlleSesonger = false,
    valgtSesong = '',
}: DialogProps) => {
    const [kopiert, setKopiert] = useState(false)
    const [visBelop, setVisBelop] = useState(true)
    const kopierTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const nullstillKopiering = () => {
        if (kopierTimerRef.current) {
            clearTimeout(kopierTimerRef.current)
            kopierTimerRef.current = null
        }
        setKopiert(false)
        setVisBelop(true)
    }

    useEffect(() => {
        return () => {
            if (kopierTimerRef.current) {
                clearTimeout(kopierTimerRef.current)
            }
        }
    }, [])

    const handleCloseModal = () => {
        nullstillKopiering()
        setSpiller(undefined)
    }

    if (!spiller) return null

    const belopKr = beregnBelopForSesongvalg(spiller.boter || [], visAlleSesonger, valgtSesong)
    const maaned = dayjs().add(-1, 'month').format('MMMM')
    const vippsUrl = generateVippsUrl('97513023', Math.round(belopKr * 100), `Bøter for måneden ${maaned}`)

    const kopierBelop = async () => {
        const bleKopiert = await kopierTilUtklippstavle(belopKr.toFixed(0))
        if (!bleKopiert) return

        setKopiert(true)
        setVisBelop(false)
        if (kopierTimerRef.current) {
            clearTimeout(kopierTimerRef.current)
        }
        kopierTimerRef.current = setTimeout(() => {
            setKopiert(false)
            setVisBelop(true)
            kopierTimerRef.current = null
        }, 1000)
    }

    return (
        <EnkelModal apen={!!spiller} onClose={handleCloseModal} tittel={tittel} innhold={innhold}>
            <div className="text-center">
                <p className="mb-4">{!innhold && `Vipps botsjef følgende beløp:`}</p>
                <div
                    className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={kopierBelop}
                >
                    <div className="flex items-center justify-center space-x-2 relative">
                        <div className={`transition-opacity duration-300 ${visBelop ? 'opacity-100' : 'opacity-0'}`}>
                            <div className="flex items-center space-x-2">
                                <span className="text-3xl font-bold text-vipps-orange tabular-nums">
                                    {formaterBelop(belopKr)}
                                </span>
                                <div onClick={(e) => e.stopPropagation()}>
                                    <KopierIkon kopiert={kopiert} onClick={kopierBelop} />
                                </div>
                            </div>
                        </div>
                        <div
                            className={`absolute transition-opacity duration-300 ${!visBelop ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <span className="text-2xl font-bold text-green-600">Beløp kopiert</span>
                        </div>
                    </div>
                </div>
                <div className="flex justify-end space-x-3">
                    <Knapp variant="secondary" tekst="Avbryt" onClick={handleCloseModal} className="min-h-11" />
                    {belopKr === 0 ? (
                        <Knapp variant="secondary" tekst="Ingen bøter å betale" className="min-h-11" disabled />
                    ) : (
                        // Ekte <a> bevarer brukerklikk for Universal Links i mobil/in-app-nettlesere og unngår Next.js router.push på ekstern URL
                        <a
                            href={vippsUrl}
                            onClick={() => {
                                void kopierTilUtklippstavle(belopKr.toFixed(0))
                            }}
                            className="inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-md transition-colors focus:outline-hidden focus:ring-2 bg-vipps-orange hover:bg-vipps-orange-dark text-white focus:ring-vipps-orange"
                        >
                            Åpne Vipps
                        </a>
                    )}
                </div>
            </div>
        </EnkelModal>
    )
}

export default VippsDialog
