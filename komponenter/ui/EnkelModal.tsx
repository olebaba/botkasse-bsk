'use client'
import React, { useEffect, useId, type ReactNode } from 'react'

interface SimpleModalProps {
    apen: boolean
    onClose: () => void
    tittel: string
    innhold?: string
    children: ReactNode
}

const EnkelModal = ({ apen, onClose, tittel, innhold, children }: SimpleModalProps) => {
    const tittelId = useId()

    useEffect(() => {
        if (!apen) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [apen, onClose])

    if (!apen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={tittelId}
                className="relative bg-white rounded-t-2xl sm:rounded-xl shadow-lg px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 max-w-lg w-full max-h-[90dvh] overflow-y-auto z-50"
            >
                <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-3 sm:hidden" aria-hidden="true" />

                <div className="flex items-center justify-between gap-2 border-b border-gray-200 pb-2 mb-4">
                    <h2 id={tittelId} className="text-lg font-bold text-vipps-dark-blue">
                        {tittel}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Steng"
                        className="min-h-11 min-w-11 -mr-2 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                        <span aria-hidden="true" className="text-2xl leading-none">
                            ×
                        </span>
                    </button>
                </div>

                {innhold && (
                    <div className="mb-4">
                        <p className="text-vipps-dark-gray">{innhold}</p>
                    </div>
                )}
                {children}
            </div>
        </div>
    )
}

export default EnkelModal
