# AGENTS-design.md

Retningslinjer for UI og design i `botkasse-bsk`.

- **Mobile-first (PWA):** Optimaliser for tommelbruk på mobil. Bruk minst `text-base` (16px) på `<input>`/`<select>` (unngår iOS-zoom) og minst `min-h-11` (44px) på interaktive trykkflater
- **Farger og tema:** Kun lyst tema (ikke bruk `dark:`-klasser). Bruk klubbfargene BSK-blå (`bg-bsk-bla`, `#004b93`) og BSK-gul (`yellow-300`). Vipps-oransje (`vipps-orange`) er reservert Vipps-betaling
- **Beløp:** Formater alltid kronebeløp med norsk tusenskille (`lib/formaterBelop.ts`) og `tabular-nums`
- **Komponenter:** Ikke overstyr bakgrunnsfarger på `Knapp` via `className` (bruker `classNames`, ikke `tailwind-merge`) — bruk eller utvid `variant`. Unngå nøstede interaktive elementer
- **Animasjoner og hover:** Hold animasjoner rolige og respekter `prefers-reduced-motion`. Pakk globale hover-stiler i `@media (hover: hover)` for å unngå hengende hover på touch-skjermer
- **Layout og modaler:** Sideavstand, maksbredde og plass til bunnnavigasjon styres sentralt i `<main>` i `app/layout.tsx` (ikke legg på egne toppmarginer per side). Gjenbruk `EnkelModal` for modaler/bottom sheets — den håndterer tilgjengelighet og mobil/iOS-scroll-lås (`position: fixed` + bevart `scrollY` og `overscroll-contain`)
