export const formaterTall = (verdi: number): string => {
    return verdi.toLocaleString('nb-NO')
}

export const formaterBelop = (belop: number): string => {
    return `${formaterTall(belop)} kr`
}
