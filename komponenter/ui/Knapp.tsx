import React from 'react'
import classNames from 'classnames'

export type KnappVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'vipps' | 'ghost'

const variantKlasser: Record<KnappVariant, string> = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 focus:ring-gray-400',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500',
    vipps: 'bg-vipps-orange hover:bg-vipps-orange-dark text-white focus:ring-vipps-orange',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 focus:ring-gray-400',
}

interface KnappProps {
    tekst?: string
    children?: React.ReactNode
    onClick?: (e?: React.MouseEvent) => void
    className?: string
    type?: 'button' | 'submit' | 'reset'
    variant?: KnappVariant
    disabled?: boolean
}

export const Knapp = ({
    tekst,
    children,
    onClick,
    className,
    type = 'button',
    variant = 'primary',
    disabled,
}: KnappProps) => {
    const defaultClassName = classNames(
        'px-4 py-2 rounded-md transition-colors focus:outline-hidden focus:ring-2',
        variantKlasser[variant],
        disabled && 'opacity-50 cursor-not-allowed',
    )

    return (
        <button type={type} className={classNames(defaultClassName, className)} onClick={onClick} disabled={disabled}>
            {children || tekst}
        </button>
    )
}
