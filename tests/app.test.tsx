import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import type { AccountService, Account } from '../src/data/contracts'

vi.mock('../src/data/catalog', () => ({ loadCatalog: vi.fn() }))

const example: Account = { uid: 'fictional', name: 'Mira', email: 'mira@example.com', verified: false, passwordProvider: true }
function service(account: Account | null = null): AccountService {
  return {
    observe: change => { change(account); return () => undefined },
    google: vi.fn(async () => {}), login: vi.fn(async () => {}), register: vi.fn(async () => {}),
    reset: vi.fn(async () => {}), verify: vi.fn(async () => {}), refresh: vi.fn(async () => {}),
    logout: vi.fn(async () => {}), deleteAccount: vi.fn(async () => {}),
    profile: vi.fn(async () => ({ displayName: 'Mira', state: 'active' as const })),
    watchCards: (_uid, change) => { change([]); return () => undefined },
    watchDiscounts: (_uid, change) => { change([]); return () => undefined },
    saveCard: vi.fn(async () => {}), saveDiscount: vi.fn(async () => {}), remove: vi.fn(async () => {}),
  }
}
const mount = (adapter: AccountService, path = '/', showEmail = true) => render(<MemoryRouter initialEntries={[path]}><App service={adapter} showEmail={showEmail} /></MemoryRouter>)
afterEach(cleanup)

describe('account screens and wallet', () => {
  it('protects direct private routes and shows both login methods', async () => {
    mount(service(), '/cards')
    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByText(/hackathon project/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Add card' })).not.toBeInTheDocument()
  })
  it('can hide email login and registration', async () => {
    mount(service(), '/register', false)
    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument()
  })
  it('shows a neutral wrong-password message', async () => {
    const adapter = service()
    vi.mocked(adapter.login).mockRejectedValue({ code: 'auth/wrong-password' })
    mount(adapter, '/login')
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'mira@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-test-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })
  it('passes authentication credentials with long digit sequences directly to the adapter', async () => {
    const adapter = service()
    mount(adapter, '/login')
    const email = 'mira1234567890@example.com'
    const password = 'FictionalReset1234567890!'
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    await waitFor(() => expect(adapter.login).toHaveBeenCalledWith(email, password))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
  it('sends password-reset requests through the authentication adapter', async () => {
    const adapter = service()
    mount(adapter, '/reset')
    const email = 'mira1234567890@example.com'
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('If an account exists for this email')
    expect(adapter.reset).toHaveBeenCalledWith(email)
  })
  it('checks both registration passwords and rejects unsafe profile names', async () => {
    const adapter = service()
    mount(adapter, '/register')
    for (const [label, value] of [['Name', 'Mira'], ['Email', 'mira@example.com'], ['Password', 'fictional1234567890'], ['Password again', 'different123']]) {
      fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } })
    }
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.')
    expect(adapter.register).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Password again'), { target: { value: 'fictional1234567890' } })
    fireEvent.change(screen.getByLabelText('Name', { exact: true }), { target: { value: '1234 5678 9012 3456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Please remove long numbers'))
    expect(adapter.register).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Name', { exact: true }), { target: { value: 'Mira' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    await waitFor(() => expect(adapter.register).toHaveBeenCalledWith('Mira', 'mira@example.com', 'fictional1234567890'))
  })
  it('requires a catalog selection and starts every new wallet card private', async () => {
    const adapter = service(example)
    const { loadCatalog } = await import('../src/data/catalog')
    vi.mocked(loadCatalog).mockResolvedValueOnce([]).mockResolvedValueOnce([
      { id: 'rewards', bank: 'Example Bank', name: 'Rewards', type: 'credit' },
    ])
    mount(adapter)
    await waitFor(() => expect(screen.getByRole('button', { name: '+ Add card' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: '+ Add card' }))
    expect(await screen.findByText(/catalog is empty/i)).toBeVisible()
    expect(screen.getByText('Save card')).toBeDisabled()
    fireEvent.click(screen.getByText('Cancel'))
    fireEvent.click(screen.getByText('+ Add card'))
    const picker = await screen.findByLabelText('Choose a card')
    expect(screen.queryByLabelText('Bank name')).toBeNull()
    expect(screen.queryByLabelText('Card name')).toBeNull()
    expect(screen.queryByLabelText('Card type')).toBeNull()
    expect(screen.getByText('Save card')).toBeDisabled()
    expect(adapter.saveCard).not.toHaveBeenCalled()
    fireEvent.change(picker, { target: { value: 'rewards' } })
    fireEvent.click(screen.getByText('Save card'))
    await waitFor(() => expect(adapter.saveCard).toHaveBeenCalledWith('fictional', expect.any(String),
      expect.objectContaining({ maxLevel: 0, name: 'Rewards', bank: 'Example Bank', type: 'credit', catalogId: 'rewards' }), true))
  })
  it('shows discount defaults and profile verification and deletion confirmation', async () => {
    mount(service(example), '/discounts')
    await waitFor(() => expect(screen.getByRole('button', { name: '+ Add discount' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: '+ Add discount' }))
    expect(screen.getByLabelText('Who can use it')).toHaveValue('Not sure')
    expect(screen.getByLabelText('Can be used with a card offer')).toHaveValue('Not sure')
    fireEvent.click(screen.getByRole('link', { name: 'My profile' }))
    expect(await screen.findByText('Email not verified')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete all my data' }))
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument()
  })
})

it('keeps the purchase draft when discounts recover after cards have loaded', async () => {
  const adapter = service(example)
  let recover = () => {}
  adapter.watchDiscounts = (_, change, fail) => {
    fail(new Error('Timeout'))
    recover = () => change([])
    return () => {}
  }
  mount(adapter, '/purchase')
  const product = await screen.findByLabelText('Product name')
  fireEvent.change(product, { target: { value: 'Phone' } })
  const submit = screen.getByRole('button', { name: 'Find options' })
  expect(submit).toBeDisabled()
  expect(screen.getByRole('alert')).toBeVisible()
  act(() => recover())
  expect(submit).toBeEnabled()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(product).toHaveValue('Phone')
})
