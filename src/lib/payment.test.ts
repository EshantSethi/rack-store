import { describe, expect, it } from 'vitest'
import { detectBrand, formatCardNumber, formatExpiry, passesLuhn, validateCard, validateUpiId } from './payment'

const now = new Date('2026-12-17T12:00:00')

describe('card helpers', () => {
  it('groups numbers in fours', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('41a11 11')).toBe('4111 11')
    expect(formatCardNumber('41111111111111119999')).toBe('4111 1111 1111 1111')
  })

  it('detects brands', () => {
    expect(detectBrand('4111')).toBe('visa')
    expect(detectBrand('5500 0000')).toBe('mastercard')
    expect(detectBrand('2221 0000')).toBe('mastercard')
    expect(detectBrand('6074 8200')).toBe('rupay')
    expect(detectBrand('3782')).toBe(null)
  })

  it('luhn', () => {
    expect(passesLuhn('4111 1111 1111 1111')).toBe(true)
    expect(passesLuhn('4111 1111 1111 1112')).toBe(false)
  })

  it('formats expiry', () => {
    expect(formatExpiry('1228')).toBe('12/28')
    expect(formatExpiry('1')).toBe('1')
  })

  it('validates a good card', () => {
    expect(validateCard({ number: '4111 1111 1111 1111', expiry: '12/28', cvv: '123', name: 'Asha Rao' }, now)).toEqual({})
  })

  it('catches expired cards but allows the current month', () => {
    expect(validateCard({ number: '4111111111111111', expiry: '11/26', cvv: '123', name: 'A B' }, now).expiry).toBe(
      'This card has expired',
    )
    expect(validateCard({ number: '4111111111111111', expiry: '12/26', cvv: '123', name: 'A B' }, now).expiry).toBeUndefined()
  })
})

describe('upi', () => {
  it('accepts normal ids', () => {
    expect(validateUpiId('asha.rao@okhdfc')).toBe(null)
    expect(validateUpiId('98765-43210@ybl')).toBe(null)
  })
  it('rejects bad ids', () => {
    expect(validateUpiId('')).not.toBe(null)
    expect(validateUpiId('asha')).not.toBe(null)
    expect(validateUpiId('asha@')).not.toBe(null)
    expect(validateUpiId('a@b1')).not.toBe(null)
  })
})
