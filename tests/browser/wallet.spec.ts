import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'

const email = 'browser-test-' + randomUUID() + '@example.com'
const password = 'FictionalBrowser123!'
const resetPassword = 'FictionalReset9876543210!'

async function fitsViewport(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

test('phone wallet persists, edits, pauses, resumes and deletes data', async ({ page, context, request }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
  await fitsViewport(page)
  await page.getByRole('link', { name: 'Create account' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Browser Example')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Password again').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Hi, Browser Example' })).toBeVisible()
  await page.getByRole('link', { name: 'My profile' }).click()
  await expect(page.getByText('Email not verified')).toBeVisible()
  await page.getByRole('link', { name: 'Savetrio.' }).click()
  for (const [name, type] of [['Rewards', 'credit'], ['Basic', 'debit']]) {
    await page.getByRole('button', { name: '+ Add card' }).click()
    await page.getByLabel('Bank name').fill('Example Bank')
    await page.getByLabel('Card name').selectOption(name)
    await page.getByLabel('Card type').selectOption(type)
    await expect(page.getByLabel('Who can see it')).toHaveValue('0')
    await fitsViewport(page)
    await page.getByRole('button', { name: 'Save card' }).click()
    await expect(page.getByRole('heading', { name: 'Example Bank · ' + name })).toBeVisible()
  }
  await page.getByRole('button', { name: 'My discounts', exact: true }).click()
  await page.getByRole('button', { name: '+ Add discount' }).click()
  await page.getByLabel('Brand', { exact: true }).fill('Example Brand')
  await page.getByLabel('Discount value').fill('15')
  await page.getByLabel('Maximum limit (₹)').fill('2000')
  await page.getByLabel('Last valid date').fill('2029-12-31')
  await page.getByLabel('Where it works (store or website)').fill('Example Store')
  await expect(page.getByLabel('Who can use it')).toHaveValue('Not sure')
  await fitsViewport(page)
  await page.getByRole('button', { name: 'Save discount' }).click()
  await expect(page.getByRole('heading', { name: 'Example Brand' })).toBeVisible()
  await page.close()
  const reopened = await context.newPage()
  await reopened.setViewportSize({ width: 390, height: 844 })
  await reopened.goto('./')
  await expect(reopened.getByRole('heading', { name: 'Example Bank · Rewards' })).toBeVisible()
  await expect(reopened.getByRole('heading', { name: 'Example Bank · Basic' })).toBeVisible()
  await fitsViewport(reopened)
  const rewards = reopened.locator('article').filter({ hasText: 'Example Bank · Rewards' })
  await rewards.getByRole('button', { name: 'Pause' }).click()
  await expect(rewards.getByText('Paused', { exact: true })).toBeVisible()
  await rewards.getByRole('button', { name: 'Resume' }).click()
  await expect(rewards.getByText('Active', { exact: true })).toBeVisible()
  await rewards.getByRole('button', { name: 'Edit' }).click()
  await reopened.getByLabel('Who can see it').selectOption('3')
  await expect(reopened.getByText(/people may guess it is you/)).toBeVisible()
  await reopened.getByRole('button', { name: 'Save card' }).click()
  await expect(rewards.getByText('Level 3 (one more step)')).toBeVisible()
  await reopened.getByRole('button', { name: 'My discounts', exact: true }).click()
  await expect(reopened.getByRole('heading', { name: 'Example Brand' })).toBeVisible()
  await reopened.getByRole('button', { name: 'Edit' }).click()
  await reopened.getByLabel('I still work here').selectOption('No')
  await reopened.getByRole('button', { name: 'Save discount' }).click()
  await expect(reopened.getByText('Stopped', { exact: true })).toBeVisible()
  await reopened.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(reopened.getByText('No discounts yet')).toBeVisible()
  await reopened.getByRole('button', { name: 'My cards', exact: true }).click()
  await reopened.locator('article').filter({ hasText: 'Example Bank · Rewards' }).getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(reopened.getByRole('heading', { name: 'Example Bank · Rewards' })).toHaveCount(0)
  await reopened.getByRole('link', { name: 'My profile' }).click()
  await reopened.getByRole('button', { name: 'Log out' }).click()
  await reopened.getByLabel('Email').fill(email)
  await reopened.getByLabel('Password').fill('wrong-password')
  await reopened.getByRole('button', { name: 'Log in' }).click()
  await expect(reopened.getByRole('alert')).toHaveText('Wrong email or password.')
  await reopened.getByRole('link', { name: 'Forgot password?' }).click()
  await expect(reopened.getByRole('heading', { name: 'Reset password' })).toBeVisible()
  await reopened.getByLabel('Email').fill(email)
  await reopened.getByRole('button', { name: 'Send reset link' }).click()
  await expect(reopened.getByRole('alert')).toHaveText(/look for a password reset email/)
  const response = await request.get('http://127.0.0.1:9099/emulator/v1/projects/demo-savetrio/oobCodes')
  const { oobCodes } = await response.json() as { oobCodes: { email: string; requestType: string; oobCode: string }[] }
  const reset = oobCodes.find(item => item.email === email && item.requestType === 'PASSWORD_RESET')
  expect(reset).toBeDefined()
  const result = await request.post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=demo-api-key', {
    data: { oobCode: reset!.oobCode, newPassword: resetPassword },
  })
  expect(result.ok()).toBe(true)
  await reopened.getByRole('link', { name: 'Back to log in' }).click()
  await expect(reopened.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
  await reopened.getByLabel('Email').fill(email)
  await reopened.getByLabel('Password').fill(resetPassword)
  await reopened.getByRole('button', { name: 'Log in' }).click()
  await expect(reopened.getByRole('heading', { name: 'Example Bank · Basic' })).toBeVisible()
  await reopened.getByRole('link', { name: 'My profile' }).click()
  await reopened.getByRole('button', { name: 'Delete all my data' }).click()
  await reopened.getByLabel('Confirm your password').fill(resetPassword)
  await reopened.getByRole('button', { name: 'Yes, delete all my data' }).click()
  await expect(reopened.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
})

test('Google popup creates and reopens the same private profile', async ({ page, context }) => {
  // The emulator widget's optional remote UI assets can delay its local click handlers.
  await context.route(/^https:\/\/(unpkg\.com|fonts\.googleapis\.com)\//, route => route.abort())
  await page.goto('./')
  const popupPromise = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  const popup = await popupPromise
  await popup.waitForLoadState('domcontentloaded')
  await popup.getByRole('button', { name: 'Add new account' }).click()
  await popup.locator('#email-input').fill('browser-google@example.com')
  await popup.locator('#display-name-input').fill('Google Fictional')
  await popup.locator('#sign-in').click()
  await expect(page.getByRole('heading', { name: 'Hi, Google Fictional' })).toBeVisible()
  await page.getByRole('link', { name: 'My profile' }).click()
  await expect(page.getByText('Email verified', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Log out' }).click()
  const second = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  const login = await second
  await login.waitForLoadState('domcontentloaded')
  await login.getByText('browser-google@example.com', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Hi, Google Fictional' })).toBeVisible()
  await page.getByRole('link', { name: 'My profile' }).click()
  await page.getByRole('button', { name: 'Delete all my data' }).click()
  const confirmation = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Yes, delete all my data' }).click()
  const reauth = await confirmation
  await reauth.waitForLoadState('domcontentloaded')
  await reauth.getByText('browser-google@example.com', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
})

test('login, wallet, editor and profile adapt to phone, tablet and desktop widths', async ({ page }) => {
  const accountEmail = 'responsive-' + randomUUID() + '@example.com'
  const widths = [320, 360, 390, 768, 1024, 1440, 1920]

  async function resize(width: number) {
    await page.setViewportSize({ width, height: 900 })
    await fitsViewport(page)
    expect(await page.locator('.app-shell').evaluate(el => el.clientWidth === document.documentElement.clientWidth)).toBe(true)
  }

  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
  for (const width of widths) {
    await resize(width)
    const intro = await page.locator('.auth-intro').boundingBox()
    const controls = await page.locator('.auth-controls').boundingBox()
    if (width >= 900) {
      expect(controls!.x).toBeGreaterThan(intro!.x + intro!.width - 1)
      expect(intro!.width + controls!.width).toBeGreaterThan(760)
    } else {
      expect(controls!.y).toBeGreaterThan(intro!.y)
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByRole('link', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible()
  await page.getByLabel('Name', { exact: true }).fill('Responsive Example')
  await page.getByLabel('Email').fill(accountEmail)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Password again').fill(password)
  await fitsViewport(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Hi, Responsive Example' })).toBeVisible()

  for (const name of ['Rewards', 'Basic']) {
    await page.getByRole('button', { name: '+ Add card' }).click()
    await page.getByLabel('Bank name').fill('Example Bank')
    await page.getByLabel('Card name').selectOption(name)
    const bank = await page.getByLabel('Bank name').boundingBox()
    const cardName = await page.getByLabel('Card name').boundingBox()
    expect(cardName!.x).toBeGreaterThan(bank!.x)
    await page.getByRole('button', { name: 'Save card' }).click()
    await expect(page.getByRole('heading', { name: 'Example Bank · ' + name })).toBeVisible()
  }

  for (const width of widths) {
    await resize(width)
    const sidebar = await page.locator('.wallet-sidebar').boundingBox()
    const wallet = await page.locator('.wallet-content').boundingBox()
    const first = await page.locator('.record-grid article').nth(0).boundingBox()
    const second = await page.locator('.record-grid article').nth(1).boundingBox()
    if (width >= 900) {
      expect(wallet!.x).toBeGreaterThan(sidebar!.x + sidebar!.width)
      expect(second!.x).toBeGreaterThan(first!.x)
    } else {
      expect(wallet!.y).toBeGreaterThan(sidebar!.y)
      if (width < 600) expect(second!.y).toBeGreaterThan(first!.y)
    }
  }

  await page.getByRole('button', { name: 'My discounts', exact: true }).click()
  await page.getByRole('button', { name: '+ Add discount' }).click()
  for (const width of [320, 768, 1440, 1920]) {
    await resize(width)
    await expect(page.getByRole('button', { name: 'Save discount' })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByRole('link', { name: 'My profile' }).click()
  await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible()
  await page.getByRole('button', { name: 'Delete all my data' }).click()
  for (const width of widths) {
    await resize(width)
    const details = await page.locator('.profile-details').boundingBox()
    const deletion = await page.locator('.profile-grid > .entry-form').boundingBox()
    if (width >= 900) expect(deletion!.x).toBeGreaterThan(details!.x)
    else expect(deletion!.y).toBeGreaterThan(details!.y)
  }
  await page.getByLabel('Confirm your password').fill(password)
  await page.getByRole('button', { name: 'Yes, delete all my data' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome to Savetrio' })).toBeVisible()
})

test('compare and edit an instant offer with cashback', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Create account' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Example Buyer')
  await page.getByLabel('Email', { exact: true }).fill(randomUUID() + '@example.com')
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Password again').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByText('+ Add card').click()
  await page.getByLabel('Bank name').fill('River')
  await page.getByLabel('Card name').selectOption('Blue')
  await page.getByText('Save card', { exact:true }).click()
  await expect(page.getByRole('heading',{name:'River · Blue'})).toBeVisible()
  await page.getByText('New purchase').click()
  await page.getByText('Add offer').click()
  const variant = page.getByRole('combobox', { name: 'Card name' })
  await expect(variant).toHaveValue('')
  await variant.selectOption('Blue')
  await page.getByText('Find options').click()
  await expect(page.getByRole('alert')).toContainText('Need more details')
  await fitsViewport(page)
  await page.getByLabel('When you save').selectOption('Instant')
  for (const [label,value] of Object.entries({
    'Product name':'Phone', Brand:'Oak', 'Exact model':'Black 256 GB', 'Store name':'Shop',
    'Price (₹)':'80000','Delivery (₹)':'0','Bank name':'River','Discount value':'10',
    'Maximum discount (₹)':'4000','Minimum purchase (₹)':'0','Last date':'2099-01-01',
    'Additional cashback (₹)':'2000'
  })) await page.getByLabel(label,{exact:true}).fill(value)
  await page.getByLabel('Card type').selectOption('credit')

  await page.getByText('Find options').click()
  await expect(page.getByText('₹76,000').first()).toBeVisible()
  await expect(page.getByText('₹74,000').first()).toBeVisible()
  await fitsViewport(page)
  await page.setViewportSize({width:390,height:820})
  await fitsViewport(page)
  await page.getByText('Edit purchase').click()
  await page.getByLabel('Price (₹)').fill('90000')
  await page.goForward()
  await expect(page.getByText('₹74,000')).toHaveCount(0)
  await page.getByLabel('Price (₹)').fill('80000')
  await page.getByLabel('EMI only').check()
  await page.getByText('Find options').click()
  await expect(page.getByText('₹74,000')).toHaveCount(0)
  await expect(page.getByText('EMI offers are not supported now')).toBeVisible()
})

test('an appointed admin can change card names and pause registration on a phone', async ({ page, context, request }) => {
  await context.route(/^https:\/\/(unpkg\.com|fonts\.googleapis\.com)\//, route => route.abort())
  await page.goto('./')
  const popupPromise = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  const popup = await popupPromise
  await popup.getByRole('button', { name: 'Add new account' }).click()
  const adminEmail = randomUUID() + '@example.com'
  await popup.locator('#email-input').fill(adminEmail)
  await popup.locator('#display-name-input').fill('Fictional Admin')
  await popup.locator('#sign-in').click()
  await expect(page.getByRole('heading', { name: 'Hi, Fictional Admin' })).toBeVisible()
  const base = 'http://127.0.0.1:8080/v1/projects/demo-savetrio/databases/(default)/documents/'
  const headers = { Authorization: 'Bearer owner' }
  const profiles = await request.get(base + 'users', { headers })
  const users = (await profiles.json()).documents as { name: string; fields: { displayName: { stringValue: string } } }[]
  const uid = users.find(user => user.fields.displayName.stringValue === 'Fictional Admin')!.name.split('/').pop()
  const role = base + 'admins/' + uid
  const grant = await request.patch(role, { headers, data: { fields: { enabled: { booleanValue: true } } } })
  expect(grant.ok()).toBe(true)
  try {
    await page.getByRole('link', { name: 'Admin', exact: true }).click()
    await page.getByLabel('Approved card names').fill('Summit\nHarbor')
    await page.getByLabel('Allow new registrations').uncheck()
    await page.getByRole('button', { name: 'Save settings' }).click()
    await expect(page.getByText('Settings saved.')).toBeVisible()
    await fitsViewport(page)
    await page.setViewportSize({ width: 390, height: 840 })
    await fitsViewport(page)
    const visitor = await context.browser()!.newPage({ baseURL: page.url().split('#')[0] })
    try {
      await visitor.goto('./#/register')
      await expect(visitor.getByText(/registrations are paused/i)).toBeVisible()
      await expect(visitor.getByLabel('Password', { exact: true })).toHaveCount(0)
    } finally {
      await visitor.close()
    }
    const concurrent = await request.patch(base + 'configuration/registration', {
      headers, data: { fields: { open: { booleanValue: true } } },
    })
    expect(concurrent.ok()).toBe(true)
    await page.getByLabel('Approved card names').fill('New offer')
    await page.getByRole('button', { name: 'Save settings' }).click()
    await expect(page.getByRole('alert')).toContainText('Another administrator')
    await page.getByRole('button', { name: 'Reload settings' }).click()
    await expect(page.getByLabel('Allow new registrations')).toBeChecked()
    await page.getByLabel('Allow new registrations').uncheck()
    await page.getByRole('button', { name: 'Save settings' }).click()
    await expect(page.getByText('Settings saved.')).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Approved card names')).toHaveValue('Summit\nHarbor')
    await expect(page.getByLabel('Allow new registrations')).not.toBeChecked()
    await page.getByRole('link', { name: /Savetrio/ }).click()
    await page.getByRole('button', { name: '+ Add card' }).click()
    await expect(page.getByLabel('Card name').locator('option')).toHaveText(['Choose a card', 'Summit', 'Harbor'])
    await request.delete(role, { headers })
    await expect(page.getByRole('link', { name: 'Admin', exact: true })).toHaveCount(0)
  } finally {
    for (const path of ['configuration/registration', 'configuration/cardNames', 'admins/' + uid]) {
      await request.delete(base + path, { headers })
    }
  }
})
