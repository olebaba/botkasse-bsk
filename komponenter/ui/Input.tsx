import { useId } from 'react'

interface InputProps {
    tittel: string
    placeholder: string
    rediger: boolean
    type?: string
}

export const Input = ({ tittel, placeholder, rediger, type }: InputProps) => {
    const id = useId()
    const inputStyling = rediger
        ? 'border-blue-400 border-2 rounded-lg bg-white placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500'
        : 'border border-gray-200 rounded-lg bg-gray-50 placeholder-gray-900 focus:outline-hidden'

    return (
        <div className="flex flex-col gap-1 mb-4 w-full">
            <label htmlFor={id} className="text-sm font-medium text-gray-700">
                {tittel}
            </label>
            <input
                id={id}
                className={`w-full min-h-11 px-3 py-2 text-base ${inputStyling}`}
                name={tittel}
                type={type || 'text'}
                placeholder={placeholder}
                readOnly={!rediger}
            />
        </div>
    )
}
