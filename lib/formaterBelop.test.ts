import { describe, expect, it } from 'vitest'
import { formaterBelop, formaterTall } from './formaterBelop'

describe('formaterBelop', () => {
    it('formaterer tall under 1000 uten tusenskille', () => {
        expect(formaterTall(0)).toBe('0')
        expect(formaterTall(450)).toBe('450')
        expect(formaterBelop(450)).toBe('450 kr')
    })

    it('formaterer tall med norsk tusenskille', () => {
        expect(formaterTall(1250)).toBe('1\u00a0250')
        expect(formaterBelop(1250)).toBe('1\u00a0250 kr')
        expect(formaterBelop(10000)).toBe('10\u00a0000 kr')
    })

    it('håndterer negative beløp', () => {
        expect(formaterBelop(-1500)).toBe('−1\u00a0500 kr')
    })
})
