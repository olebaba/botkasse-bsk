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

    useEffect(() => {
        if (!apen) return

        const scrollY = window.scrollY
        const opprinneligHtmlOverflow = document.documentElement.style.overflow
        const opprinneligBodyOverflow = document.body.style.overflow
        const opprinneligBodyPosition = document.body.style.position
        const opprinneligBodyTop = document.body.style.top
        const opprinneligBodyLeft = document.body.style.left
        const opprinneligBodyRight = document.body.style.right

        document.documentElement.style.overflow = 'hidden'
        document.body.style.overflow = 'hidden'
        document.body.style.position = 'fixed'
        document.body.style.top = `-${scrollY}px`
        document.body.style.left = '0'
        document.body.style.right = '0'

        return () => {
            document.documentElement.style.overflow = opprinneligHtmlOverflow
            document.body.style.overflow = opprinneligBodyOverflow
            document.body.style.position = opprinneligBodyPosition
            document.body.style.top = opprinneligBodyTop
            document.body.style.left = opprinneligBodyLeft
            document.body.style.right = opprinneligBodyRight
            window.scrollTo(0, scrollY)
        }
    }, [apen])

    if (!apen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <div className="fixed inset-0 bg-black/50 touch-none" onClick={onClose} aria-hidden="true" />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={tittelId}
                className="relative bg-white rounded-t-2xl sm:rounded-xl shadow-lg px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain z-50"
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
