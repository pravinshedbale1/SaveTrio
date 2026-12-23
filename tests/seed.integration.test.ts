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
