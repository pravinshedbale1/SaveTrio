import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import type { AccountService, Account } from '../src/data/contracts'

const example: Account = { uid: 'fictional', name: 'Mira', email: 'mira@example.com', verified: false, passwordProvider: true }
function service(account: Account | null = null): AccountService {
  return {
    observe: change => { change(account); return () => undefined },
    google: vi.fn(async () => {}), login: vi.fn(async () => {}), register: vi.fn(async () => {}),
    reset: vi.fn(async () => {}), verify: vi.fn(async () => {}), refresh: vi.fn(async () => {}),
    logout: vi.fn(async () => {}), deleteAccount: vi.fn(async () => {}),
    profile: vi.fn(async () => ({ displayName: 'Mira', state: 'active' as const })),
    watchAdmin: (_, change) => { change(false); return () => undefined },
    watchRegistration: change => { change(true); return () => undefined },
    loadSettings: async () => ({ names: ['Rewards'], open: true }),
    saveSettings: vi.fn(async () => {}),
    watchCardNames: change => { change(['Rewards', 'Basic']); return () => undefined },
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
  it('shows card defaults and privacy warning and rejects a long number before saving', async () => {
    const adapter = service(example)
    mount(adapter)
    await waitFor(() => expect(screen.getByRole('button', { name: '+ Add card' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: '+ Add card' }))
    expect(screen.getByLabelText('Who can see it')).toHaveValue('0')
    fireEvent.change(screen.getByLabelText('Who can see it'), { target: { value: '2' } })
    expect(screen.getByText(/people may guess it is you/i)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Bank name'), { target: { value: 'Example Bank' } })
    const names = screen.getByRole('combobox', { name: 'Card name' })
    expect(names).toBeRequired()
    expect(screen.queryByRole('option', { name: 'Custom' })).toBeNull()
    fireEvent.change(names, { target: { value: 'Rewards' } })
    fireEvent.change(screen.getByLabelText('Bank name'), { target: { value: '1234 5678 9012 3456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save card' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Please remove long numbers')
    expect(adapter.saveCard).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Bank name'), { target: { value: 'Example Bank' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save card' }))
    await waitFor(() => expect(adapter.saveCard).toHaveBeenCalledWith('fictional', expect.any(String), expect.objectContaining({ maxLevel: 2, name: 'Rewards' }), true))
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

it('allows reduced visibility on a retired card and blocks resume until renamed', async () => {
  const adapter = service(example)
  const card = { id: 'old', bank: 'Example Bank', name: 'Retired', type: 'credit' as const, paused: true, maxLevel: 2 as const, version: 1 }
  adapter.watchCards = (_, change) => { change([card]); return () => undefined }
  mount(adapter, '/cards')
  expect(await screen.findByRole('button', { name: 'Resume' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
  fireEvent.change(screen.getByLabelText('Who can see it'), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save card' }))
  await waitFor(() => expect(adapter.saveCard).toHaveBeenCalledWith('fictional', 'old', expect.objectContaining({ name: 'Retired', maxLevel: 0 }), false))
})

it('shows admin settings only for an appointed admin and saves the selected policy', async () => {
  const adapter = service({ ...example, verified: true })
  adapter.watchAdmin = (_, change) => { change(true); return () => undefined }
  mount(adapter, '/admin')
  const names = await screen.findByLabelText('Approved card names')
  fireEvent.change(names, { target: { value: 'Gold\nSilver' } })
  fireEvent.click(screen.getByLabelText('Allow new registrations'))
  fireEvent.click(screen.getByRole('button', { name: 'Save settings' }))
  await waitFor(() => expect(adapter.saveSettings).toHaveBeenCalledWith(
    { names: ['Rewards'], open: true }, { names: ['Gold', 'Silver'], open: false },
  ))
})

it('protects the admin route from ordinary accounts', async () => {
  mount(service(example), '/admin')
  expect(await screen.findByRole('heading', {name:'Hi, Mira'})).toBeVisible()
  expect(screen.queryByText('Admin')).toBeNull()
})

it('hides the signup form during a registration pause', async () => {
  const adapter = service()
  adapter.watchRegistration = change => { change(false); return () => undefined }
  mount(adapter, '/register')
  expect(await screen.findByText(/new registrations are paused/i)).toBeVisible()
  expect(screen.queryByLabelText('Password')).toBeNull()
})

it('allows a pause alone on a retired card while protecting its identity and visibility', async () => {
  const adapter = service(example)
  const card = { id: 'old', bank: 'Example Bank', name: 'Retired', type: 'credit' as const, paused: false, maxLevel: 1 as const, version: 1 }
  adapter.watchCards = (_, change) => { change([card]); return () => undefined }
  mount(adapter, '/cards')
  fireEvent.click(await screen.findByRole('button', { name: 'Edit' }))
  fireEvent.click(screen.getByLabelText('Pause this card'))
  const save = screen.getByRole('button', { name: 'Save card' })
  const visibility = screen.getByLabelText('Who can see it')
  fireEvent.change(visibility, { target: { value: '2' } })
  fireEvent.click(save)
  expect(adapter.saveCard).not.toHaveBeenCalled()
  fireEvent.change(visibility, { target: { value: '1' } })
  const bank = screen.getByLabelText('Bank name')
  fireEvent.change(bank, { target: { value: 'Other Bank' } })
  fireEvent.click(save)
  expect(adapter.saveCard).not.toHaveBeenCalled()
  fireEvent.change(bank, { target: { value: card.bank } })
  fireEvent.click(save)
  await waitFor(() => expect(adapter.saveCard).toHaveBeenCalledWith('fictional', 'old',
    expect.objectContaining({ paused: true, name: card.name, maxLevel: 1 }), false))
})
