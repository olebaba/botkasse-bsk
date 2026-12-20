'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Logo from '@/ikoner/logo/logo.tsx'
import type { NavIkon, SideLenke } from '@/komponenter/navigasjon/Navbar.tsx'

const erAktivRute = (pathname: string, href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '/boter') return pathname === '/boter'
    return pathname === href || pathname.startsWith(`${href}/`)
}

const Ikon = ({ type }: { type: NavIkon }) => {
    switch (type) {
        case 'boter':
            return (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                </svg>
            )
        case 'satser':
            return (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                </svg>
            )
        case 'minside':
            return (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                </svg>
            )
        case 'botsjef':
            return (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                </svg>
            )
    }
}

const DesktopMeny = ({ lenker, pathname }: { lenker: SideLenke[]; pathname: string }) => (
    <div className="hidden sm:flex items-center gap-2">
        {lenker.map((link) => {
            const aktiv = erAktivRute(pathname, link.href)
            return (
                <Link
                    key={link.href}
                    href={link.href}
                    aria-current={aktiv ? 'page' : undefined}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        aktiv
                            ? 'bg-slate-900 text-yellow-300'
                            : 'bg-white/90 text-slate-800 hover:bg-slate-900 hover:text-white'
                    }`}
                >
                    {link.label}
                </Link>
            )
        })}
    </div>
)

const BunnNavigasjon = ({ lenker, pathname }: { lenker: SideLenke[]; pathname: string }) => (
    <nav
        aria-label="Mobilnavigasjon"
        className="sm:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-xs border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
        <ul className="grid auto-cols-fr grid-flow-col">
            {lenker.map((lenke) => {
                const aktiv = erAktivRute(pathname, lenke.href)
                return (
                    <li key={lenke.href}>
                        <Link
                            href={lenke.href}
                            aria-label={lenke.label}
                            aria-current={aktiv ? 'page' : undefined}
                            className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-14 text-xs font-medium transition-colors ${
                                aktiv ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <span
                                aria-hidden="true"
                                className={`inline-flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
                                    aktiv ? 'bg-yellow-300 text-slate-950' : ''
                                }`}
                            >
                                <Ikon type={lenke.ikon} />
                            </span>
                            <span className="leading-none">{lenke.kortLabel}</span>
                        </Link>
                    </li>
                )
            })}
        </ul>
    </nav>
)

const NavbarMeny = ({ sideLenker }: { sideLenker: SideLenke[] }) => {
    const pathname = usePathname()

    return (
        <>
            <header className="bg-yellow-300 border-b border-yellow-400/70 fixed top-0 inset-x-0 z-50">
                <nav aria-label="Toppmeny" className="max-w-5xl flex justify-between items-center mx-auto px-4 py-3">
                    <Link href="/" className="flex items-center space-x-3">
                        <Logo />
                    </Link>
                    <DesktopMeny lenker={sideLenker} pathname={pathname} />
                </nav>
            </header>
            <BunnNavigasjon lenker={sideLenker} pathname={pathname} />
        </>
    )
}

export default NavbarMeny
