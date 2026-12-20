import NavbarMeny from '@/komponenter/navigasjon/navbarMeny.tsx'
import { validateRequest } from '@/lib/auth/validateRequest.ts'

export type NavIkon = 'boter' | 'satser' | 'minside' | 'botsjef'

export interface SideLenke {
    href: string
    label: string
    kortLabel: string
    ikon: NavIkon
}

export default async function Navbar() {
    const { user } = await validateRequest()
    const sideLenker: SideLenke[] = [
        { href: '/', label: 'Spilleres bøter', kortLabel: 'Bøter', ikon: 'boter' },
        { href: '/boter', label: 'Oversikt typer bøter', kortLabel: 'Satser', ikon: 'satser' },
        {
            href: '/minside',
            label: `${user ? 'Min side' : 'Lag bruker'}`,
            kortLabel: `${user ? 'Min side' : 'Bruker'}`,
            ikon: 'minside',
        },
    ]
    if (user?.type == 'admin') {
        sideLenker.push({
            href: '/boter/sjef',
            label: 'Botsjef 🔐',
            kortLabel: 'Botsjef',
            ikon: 'botsjef',
        })
    }

    return <NavbarMeny sideLenker={sideLenker} />
}
