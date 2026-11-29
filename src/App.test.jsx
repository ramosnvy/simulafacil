import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

// A aplicação usa HashRouter: a rota é definida pelo hash da URL.
function renderAt(path) {
  window.location.hash = `#${path}`
  return render(<App />)
}

const money = (text) => text.replace(/\s/g, ' ')

describe('navegação', () => {
  it('abre a página inicial com as três ferramentas', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Decisões financeiras')
    expect(screen.getByRole('link', { name: /Juros compostos Veja/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Financiamento Compare/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Comparador de investimentos/ })).toBeInTheDocument()
    expect(screen.getByTestId('app-version')).toHaveTextContent(/^v\d+\.\d+\.\d+$/)
  })

  it('navega pelo menu até a página Sobre', async () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    await userEvent.click(within(nav).getByRole('link', { name: 'Sobre' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sobre o SimulaFácil')
  })

  it('mostra página não encontrada para rota inexistente', () => {
    renderAt('/nao-existe')
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument()
  })
})

describe('simulador de juros compostos', () => {
  it('calcula o resultado com os valores padrão', () => {
    renderAt('/juros-compostos')
    expect(screen.getByRole('heading', { name: 'Resultado' })).toBeInTheDocument()
    // 1000 + 300 × 120 meses
    expect(money(screen.getByText('Total investido', { selector: '.label' }).nextSibling.textContent)).toBe('R$ 37.000,00')
    expect(screen.getAllByRole('row')).toHaveLength(11) // cabeçalho + 10 anos
  })

  it('mostra erro quando o período é inválido', async () => {
    renderAt('/juros-compostos')
    const field = screen.getByLabelText('Período (anos)')
    await userEvent.clear(field)
    expect(screen.getByText('Preencha valores válidos para ver a simulação.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Resultado' })).not.toBeInTheDocument()
  })
})

describe('simulador de financiamento', () => {
  it('compara SAC e Price e indica o menor custo', () => {
    renderAt('/financiamento')
    expect(money(screen.getByText(/Valor financiado/).textContent)).toBe('Valor financiado: R$ 240.000,00')
    const sacRow = screen.getAllByRole('row').find((row) => row.textContent.startsWith('SAC'))
    expect(sacRow).toHaveTextContent('Menor custo')
  })

  it('alterna a tabela mês a mês entre SAC e Price', async () => {
    renderAt('/financiamento')
    const group = screen.getByRole('group', { name: 'Sistema de amortização' })
    const price = within(group).getByRole('button', { name: 'Price' })
    await userEvent.click(price)
    expect(price).toHaveAttribute('aria-pressed', 'true')
  })

  it('rejeita entrada maior que o valor do bem', async () => {
    renderAt('/financiamento')
    const field = screen.getByLabelText('Entrada (R$)')
    await userEvent.clear(field)
    await userEvent.type(field, '400000')
    expect(screen.getByText(/A entrada deve ser menor/)).toBeInTheDocument()
  })
})

describe('comparador de investimentos', () => {
  it('ordena os produtos por rendimento líquido e mostra o patrocinado', () => {
    renderAt('/investimentos')
    expect(screen.getByRole('heading', { name: 'Ranking por rendimento líquido' })).toBeInTheDocument()
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(2)
    expect(rows[0]).toHaveTextContent('Melhor opção')
    expect(screen.getByText('Patrocinado')).toBeInTheDocument()
  })

  it('mostra erro para prazo fora do limite', async () => {
    renderAt('/investimentos')
    const field = screen.getByLabelText('Prazo (meses)')
    await userEvent.clear(field)
    await userEvent.type(field, '999')
    expect(screen.getByText(/prazo entre 1 e 360 meses/)).toBeInTheDocument()
  })
})
