import { describe, expect, it } from 'vitest'
import {
  annualToMonthlyRate,
  incomeTaxRate,
  savingsAnnualRate,
  simulateCompoundInterest,
  simulateInvestment,
  simulatePrice,
  simulateSac,
} from './finance.js'

describe('annualToMonthlyRate', () => {
  it('converte taxa anual em mensal equivalente (juros compostos)', () => {
    const monthly = annualToMonthlyRate(12)
    expect(Math.pow(1 + monthly, 12)).toBeCloseTo(1.12, 10)
  })

  it('retorna zero para taxa zero', () => {
    expect(annualToMonthlyRate(0)).toBe(0)
  })
})

describe('simulateCompoundInterest', () => {
  it('sem juros, o saldo final é a soma dos aportes', () => {
    const result = simulateCompoundInterest({ initial: 1000, monthly: 100, annualRate: 0, months: 12 })
    expect(result.totalInvested).toBe(2200)
    expect(result.finalBalance).toBe(2200)
    expect(result.totalInterest).toBe(0)
    expect(result.rows).toHaveLength(12)
  })

  it('aplica juros compostos sobre o valor inicial', () => {
    const result = simulateCompoundInterest({ initial: 1000, monthly: 0, annualRate: 10, months: 12 })
    expect(result.finalBalance).toBeCloseTo(1100, 6)
    expect(result.totalInterest).toBeCloseTo(100, 6)
  })

  it('juros crescem a cada mês', () => {
    const { rows } = simulateCompoundInterest({ initial: 0, monthly: 500, annualRate: 12, months: 24 })
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].interest).toBeGreaterThan(rows[i - 1].interest)
    }
  })

  it('com zero meses retorna o valor inicial', () => {
    const result = simulateCompoundInterest({ initial: 500, monthly: 50, annualRate: 10, months: 0 })
    expect(result.rows).toEqual([])
    expect(result.finalBalance).toBe(500)
    expect(result.totalInterest).toBe(0)
  })
})

describe('simulatePrice', () => {
  it('mantém parcelas constantes e quita o saldo', () => {
    const result = simulatePrice({ principal: 100000, annualRate: 12, months: 120 })
    const installments = result.rows.map((row) => row.installment)
    installments.forEach((value) => expect(value).toBeCloseTo(installments[0], 8))
    expect(result.rows.at(-1).balance).toBeCloseTo(0, 4)
    expect(result.firstInstallment).toBeCloseTo(result.lastInstallment, 8)
  })

  it('soma das amortizações é igual ao valor financiado', () => {
    const result = simulatePrice({ principal: 50000, annualRate: 9, months: 60 })
    const amortized = result.rows.reduce((sum, row) => sum + row.amortization, 0)
    expect(amortized).toBeCloseTo(50000, 4)
    expect(result.totalPaid).toBeCloseTo(50000 + result.totalInterest, 4)
  })

  it('com taxa zero divide o valor igualmente', () => {
    const result = simulatePrice({ principal: 12000, annualRate: 0, months: 12 })
    expect(result.firstInstallment).toBe(1000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPaid).toBe(12000)
  })
})

describe('simulateSac', () => {
  it('amortização constante e parcelas decrescentes', () => {
    const result = simulateSac({ principal: 120000, annualRate: 10, months: 120 })
    result.rows.forEach((row) => expect(row.amortization).toBeCloseTo(1000, 8))
    expect(result.firstInstallment).toBeGreaterThan(result.lastInstallment)
    expect(result.rows.at(-1).balance).toBeCloseTo(0, 6)
  })

  it('SAC paga menos juros que Price nas mesmas condições', () => {
    const input = { principal: 240000, annualRate: 11, months: 360 }
    expect(simulateSac(input).totalInterest).toBeLessThan(simulatePrice(input).totalInterest)
  })
})

describe('incomeTaxRate (tabela regressiva)', () => {
  it.each([
    [1, 22.5],
    [180, 22.5],
    [181, 20],
    [360, 20],
    [361, 17.5],
    [720, 17.5],
    [721, 15],
    [3600, 15],
  ])('%i dias → %f%%', (days, expected) => {
    expect(incomeTaxRate(days)).toBe(expected)
  })
})

describe('savingsAnnualRate', () => {
  it('rende 0,5% a.m. quando a Selic é maior que 8,5%', () => {
    expect(savingsAnnualRate(15)).toBeCloseTo((Math.pow(1.005, 12) - 1) * 100, 10)
  })

  it('rende 70% da Selic quando a Selic é até 8,5%', () => {
    expect(savingsAnnualRate(8)).toBeCloseTo(5.6, 10)
    expect(savingsAnnualRate(8.5)).toBeCloseTo(5.95, 10)
  })
})

describe('simulateInvestment', () => {
  it('desconta IR conforme o prazo', () => {
    const result = simulateInvestment({ amount: 10000, annualRate: 10, months: 12, taxExempt: false })
    expect(result.gross).toBeCloseTo(11000, 6)
    expect(result.taxRate).toBe(20)
    expect(result.tax).toBeCloseTo(200, 6)
    expect(result.net).toBeCloseTo(10800, 6)
    expect(result.netProfit).toBeCloseTo(800, 6)
  })

  it('não desconta IR de investimentos isentos', () => {
    const result = simulateInvestment({ amount: 10000, annualRate: 10, months: 12, taxExempt: true })
    expect(result.taxRate).toBe(0)
    expect(result.tax).toBe(0)
    expect(result.net).toBeCloseTo(result.gross, 10)
  })
})
