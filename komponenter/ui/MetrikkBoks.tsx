import React from 'react'

interface MetrikkBoksProps {
    verdi: number
    enhet?: string
    tekst: string
    farge: 'red' | 'blue' | 'green' | 'gray'
    className?: string
}

const MetrikkBoks: React.FC<MetrikkBoksProps> = ({ verdi, enhet, tekst, farge, className = '' }) => {
    const fargeKlasser = {
        red: 'bg-linear-to-r from-red-50 to-orange-50 border-red-200',
        blue: 'bg-linear-to-r from-blue-50 to-indigo-50 border-blue-200',
        green: 'bg-linear-to-r from-green-50 to-emerald-50 border-green-200',
        gray: 'bg-white/80 border-gray-200',
    }

    const tekstFarger = {
        red: 'text-red-600',
        blue: 'text-blue-600',
        green: 'text-green-600',
        gray: 'text-gray-600',
    }

    return (
        <div className={`${fargeKlasser[farge]} rounded-lg p-2 border flex flex-col justify-center ${className}`}>
            <div className="text-center">
                <div className={`text-base sm:text-lg font-bold whitespace-nowrap ${tekstFarger[farge]}`}>
                    {enhet ? `${verdi} ${enhet}` : verdi}
                </div>
                <div className="text-xs text-gray-600 leading-tight">{tekst}</div>
            </div>
        </div>
    )
}

export default MetrikkBoks
