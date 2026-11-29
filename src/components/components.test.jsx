import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import AdSlot from './AdSlot.jsx'
import NumberField from './NumberField.jsx'

describe('AdSlot', () => {
  it('exibe banner horizontal por padrão', () => {
    render(<AdSlot />)
    const slot = screen.getByRole('complementary', { name: 'Espaço publicitário' })
    expect(slot).toHaveClass('banner')
    expect(slot).toHaveTextContent('728 × 90')
  })

  it('exibe formato lateral', () => {
    render(<AdSlot format="sidebar" />)
    expect(screen.getByRole('complementary')).toHaveTextContent('300 × 250')
  })
})

describe('NumberField', () => {
  it('associa o rótulo ao campo e mostra dica', () => {
    render(<NumberField label="Prazo" prefix="anos" value="10" onChange={() => {}} hint="Até 35" />)
    expect(screen.getByLabelText('Prazo (anos)')).toHaveValue(10)
    expect(screen.getByText('Até 35')).toBeInTheDocument()
  })

  it('repassa o valor digitado', async () => {
    const onChange = vi.fn()
    render(<NumberField label="Valor" value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('Valor'), '5')
    expect(onChange).toHaveBeenCalledWith('5')
  })
})
