export async function seedCatalog() {
  const catalog = 'http://127.0.0.1:8080/v1/projects/demo-savetrio/databases/(default)/documents/cardCatalog/'
  for (const [id, bank, name, type] of [
    ['rewards', 'Example Bank', 'Rewards', 'credit'],
    ['basic', 'Example Bank', 'Basic', 'debit'],
    ['blue', 'River', 'Blue', 'credit'],
  ]) {
    const response = await fetch(catalog + id, {
      method: 'PATCH', redirect: 'error',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: {
        bank: { stringValue: bank }, name: { stringValue: name }, type: { stringValue: type },
      } }),
    })
    if (!response.ok) throw new Error('Could not prepare the emulator card catalog.')
  }
}
