import { describe, expect, it } from 'vitest'
import { generateVippsUrl } from './vipps'

describe('generateVippsUrl', () => {
    it('lager riktig Vipps QR-lenke med mobilnummer, beløp i øre og URL-kodet melding', () => {
        const url = generateVippsUrl('97513023', 15000, 'Bøter for måneden februar')

        expect(url).toBe(
            'https://qr.vipps.no/28/2/01/031/97513023?v=1&a=15000&m=B%C3%B8ter%20for%20m%C3%A5neden%20februar',
        )
    })

    it('håndterer spesialtegn i meldingen', () => {
        const url = generateVippsUrl('12345678', 5000, 'ÆØÅ & ?')

        expect(url).toBe('https://qr.vipps.no/28/2/01/031/12345678?v=1&a=5000&m=%C3%86%C3%98%C3%85%20%26%20%3F')
    })
})
