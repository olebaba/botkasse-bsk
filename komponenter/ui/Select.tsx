import React from 'react'
import classNames from 'classnames'

interface SelectProps {
    id: string
    value: string
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
    className?: string
    children: React.ReactNode
}

export const Select: React.FC<SelectProps> = ({ id, value, onChange, className, children }) => {
    const defaultClassName =
        'min-w-0 max-w-full min-h-11 px-3 py-2 rounded-lg border border-gray-300 bg-white text-base'

    return (
        <select id={id} className={classNames(defaultClassName, className)} value={value} onChange={onChange}>
            {children}
        </select>
    )
}
