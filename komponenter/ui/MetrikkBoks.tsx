import React from 'react'
import { formaterTall } from '@/lib/formaterBelop.ts'

interface MetrikkBoksProps {
    verdi: number
    enhet?: string
    tekst: string
    farge: 'red' | 'blue' | 'green' | 'gray'
    className?: string
}

const MetrikkBoks: React.FC<MetrikkBoksProps> = ({ verdi, enhet, tekst, farge, className = '' }) => {
    const fargeKlasser = {
        red: 'bg-red-50/70 border-red-200',
        blue: 'bg-slate-50 border-slate-200',
        green: 'bg-emerald-50/70 border-emerald-200',
        gray: 'bg-slate-50 border-slate-200',
    }

    const tekstFarger = {
        red: 'text-red-600',
        blue: 'text-slate-900',
        green: 'text-green-700',
        gray: 'text-slate-600',
    }

    return (
        <div className={`${fargeKlasser[farge]} rounded-lg p-2 border flex flex-col justify-center ${className}`}>
            <div className="text-center">
                <div className={`text-base sm:text-lg font-bold whitespace-nowrap tabular-nums ${tekstFarger[farge]}`}>
                    {enhet ? `${formaterTall(verdi)} ${enhet}` : formaterTall(verdi)}
                </div>
                <div className="text-xs text-gray-600 leading-tight">{tekst}</div>
            </div>
        </div>
    )
}

export default MetrikkBoks
