// @vitest-environment node
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { expect, it } from 'vitest'

const exec = promisify(execFile)

it('seeds four emulator accounts, reuses them and refuses a real project setting', async () => {
  await expect(exec(process.execPath, ['scripts/seed-emulator.mjs'], {
    env: { ...process.env, GCLOUD_PROJECT: 'fictional-non-demo-project' },
  })).rejects.toThrow('Seed stopped')
  await exec(process.execPath, ['scripts/seed-emulator.mjs'])
  await exec(process.execPath, ['scripts/seed-emulator.mjs'])
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-savetrio/accounts:batchGet', { headers: { Authorization: 'Bearer owner' } })
  expect(response.ok).toBe(true)
  const { users } = await response.json() as { users: { email: string }[] }
  for (const name of ['pravin', 'rahul', 'amit', 'zoya']) {
    expect(users.filter(user => user.email === name + '@example.com')).toHaveLength(1)
  }
}, 30_000)

it('creates only the three requested direct links and reuses them on repeat runs', async () => {
  const args = ['scripts/seed-emulator.mjs', '--circle']
  await expect(exec(process.execPath, args, {
    env: { ...process.env, FIRESTORE_EMULATOR_HOST: 'example.com:8080' },
  })).rejects.toThrow('Seed stopped')
  await exec(process.execPath, args)
  await exec(process.execPath, args)
  const headers = { Authorization: 'Bearer owner' }
  const accounts = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-savetrio/accounts:batchGet', { headers })
  const { users } = await accounts.json() as { users: { email: string; localId: string }[] }
  const chain = ['pravin', 'rahul', 'amit', 'zoya'].map(name =>
    users.find(person => person.email === name + '@example.com')!.localId)
  const base = 'http://127.0.0.1:8080/v1/projects/demo-savetrio/databases/(default)/documents/'
  for (const [index, uid] of chain.entries()) {
    const result = await fetch(base + 'users/' + uid + '/ready', { headers })
    expect(result.ok).toBe(true)
    const { documents } = await result.json() as { documents: { name: string }[] }
    const neighbours = chain.filter((_, i) => Math.abs(index - i) === 1)
    expect(documents.map(record => record.name.split('/').pop()).sort()).toEqual(neighbours.sort())
    if (neighbours.length === 2) {
      const setting = await fetch(base + 'users/' + uid + '/settings/circle', { headers })
      expect((await setting.json()).fields.reach.booleanValue).toBe(true)
    }
  }
}, 30_000)
