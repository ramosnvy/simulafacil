import { describe, expect, it } from 'vitest'
import { formatCurrency, formatPercent, parseNumber } from './format.js'

// Intl usa espaço não separável entre "R$" e o valor.
const normalize = (text) => text.replace(/\s/g, ' ')

describe('formatCurrency', () => {
  it('formata em reais no padrão brasileiro', () => {
    expect(normalize(formatCurrency(1234.5))).toBe('R$ 1.234,50')
    expect(normalize(formatCurrency(0))).toBe('R$ 0,00')
  })
})

describe('formatPercent', () => {
  it('usa vírgula decimal e no máximo duas casas', () => {
    expect(formatPercent(12.345)).toBe('12,35%')
    expect(formatPercent(15)).toBe('15%')
  })
})

describe('parseNumber', () => {
  it('aceita vírgula como separador decimal', () => {
    expect(parseNumber('10,5')).toBe(10.5)
    expect(parseNumber(' 42 ')).toBe(42)
  })

  it('devolve números sem conversão', () => {
    expect(parseNumber(7)).toBe(7)
  })

  it('retorna NaN para texto vazio ou inválido', () => {
    expect(parseNumber('')).toBeNaN()
    expect(parseNumber('abc')).toBeNaN()
  })
})
