import { expect, it } from 'vitest'
import { prepare, readSummary, search, type Entry, type Records } from '../src/lib/ready'
import { newDiscount } from '../src/lib/wallet'

function card(code: string, maxLevel = 3, variant = 'Gold'): Entry {
  return { catalogId: 'gold', bank: 'HDFC', type: 'credit', variant, code, level: 1, maxLevel, confirmed: 100 }
}

function network(size: number) {
  const people = Array.from({ length: size }, (_, id) => ({
    id: String(id), friends: new Set<number>(), own: [] as Entry[], inbox: new Map() as Records, reach: true
  }))
  function link(a: number, b: number) {
    people[a].friends.add(b)
    people[b].friends.add(a)
  }
  function settle() {
    let writes = 0
    for (let round = 0; round < 8; round++) {
      const before = writes
      for (const sender of people) {
        for (const index of sender.friends) {
          const receiver = people[index]
          const next = prepare(sender.own,sender.inbox,receiver.id,sender.reach)
          if (JSON.stringify(receiver.inbox.get(sender.id)) === JSON.stringify(next)) continue
          receiver.inbox.set(sender.id,next)
          writes++
        }
      }
      if (writes === before) return writes
    }
    throw Error('Network did not settle')
  }
  function find(index: number) {
    const buyer = people[index]
    return search(buyer.inbox,new Set(buyer.own.map(item => item.code)))
  }
  return { people, link, settle, find }
}

it('passes through Amit and Rahul, preserves age and withdraws on changes', () => {
  const { people, link, settle, find } = network(5)
  const [pravin,rahul,amit,zoya] = people
  link(0,1)
  link(1,2)
  link(2,3)
  link(0,4)
  settle()
  zoya.own.push(card('z'))
  expect(settle()).toBe(3)
  expect(settle()).toBe(0)
  expect(amit.inbox.get(zoya.id)?.cards).toEqual([card('z')])
  expect(rahul.inbox.get(amit.id)?.cards).toEqual([{ ...card('z'), level: 2 }])
  expect(find(0)).toEqual([{ ...card('z'), friend: rahul.id, level: 3 }])
  expect(find(4)).toEqual([])
  expect(zoya.inbox.get(amit.id)?.cards).toEqual([])
  zoya.own[0].maxLevel = 2
  settle()
  expect(find(1)[0].level).toBe(2)
  expect(find(0)).toEqual([])
  zoya.own[0].maxLevel = 3
  amit.reach = false
  amit.own.push(card('a'))
  settle()
  expect(find(1).map(c => c.code)).toEqual(['a'])
  expect(find(0).map(c => c.code)).toEqual(['a'])
  amit.reach = true
  settle()
  expect(find(0)).toHaveLength(2)
  zoya.own = []
  settle()
  for (const person of people) expect(find(+person.id).some(c => c.code === 'z')).toBe(false)
  link(0,2)
  pravin.own.push(card('p'))
  settle()
  expect(find(0)).toEqual([{ ...card('a'), friend: amit.id }])
})

it('keeps three per variant and restricts direct discounts', () => {
  const discount = { ...newDiscount(), brand: 'Demo', store: 'Shop', endsAt: '2099-01-01', usesLeft: 1, audience: 'Friends' as const, stillEmployed: true }
  const family = { ...discount, kind: 'family' as const, audience: 'Family' as const }
  const items = [discount, family, { ...discount, audience: 'Not sure' as const }]
  const result = prepare(['d','b','a','c'].map(id => card(id)),new Map(),'peer',false,items)
  expect(result.cards.map(c => c.code)).toEqual(['a','b','c'])
  expect(result.discounts).toHaveLength(1)
  expect(prepare([],new Map(),'peer',false,items,true).discounts).toEqual(['family'])
  expect(prepare([],new Map([['sender',result]]),'peer',true).discounts).toEqual([])
})

it.each([false,true])('checks every buyer against full traversal before and after edits (crowded types: %s)', crowded => {
  let seed = 7123
  function random(n: number) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return Math.floor(seed / 2**32 * n)
  }
  const { people, link, settle, find } = network(200)
  const pool = Array.from({length: 600}, (_, i) => String(Math.floor(i / 3)))
  for (const [index, person] of people.entries()) {
    person.reach = random(5) !== 0
    for (let i = 0; i < 4; i++) {
      const peer = random(200)
      if (peer !== index) link(index,peer)
    }
    for (let i = 0; i < random(5); i++) {
      person.own.push(card('random-' + index + '-' + i,random(4),crowded ? String(random(30)) : pool.splice(random(pool.length),1)[0]))
    }
  }
  function compareAll() {
    settle()
    for (const [index, buyer] of people.entries()) {
      const expected = new Map<string,number>()
      const types = new Map<string,string>()
      function visit(current: number, depth: number) {
        for (const peer of people[current].friends) {
          if (peer === index) continue
          for (const item of people[peer].own) {
            types.set(item.code,item.variant)
            if (item.maxLevel >= depth && depth < (expected.get(item.code) ?? 4)) expected.set(item.code,depth)
          }
          if (depth < 3 && people[peer].reach) visit(peer, depth + 1)
        }
      }
      visit(index,1)
      const actual = find(index).map(item => [item.code,item.level] as const)
      function topThree(routes: (readonly [string,number])[]) {
        const counts = new Map<string,number>()
        return routes.sort(([a,x],[b,y]) => x-y || a.localeCompare(b)).filter(([code]) => {
          const variant = types.get(code)!
          counts.set(variant,(counts.get(variant) ?? 0) + 1)
          return counts.get(variant)! <= 3
        })
      }
      if (crowded) expect(topThree(actual)).toEqual(topThree([...expected]))
      else expect(actual.sort()).toEqual([...expected].sort())
      expect(buyer.inbox.size).toBe(buyer.friends.size)
    }
  }
  compareAll()
  for (const person of people) {
    if (random(3) === 0) person.own.pop()
    if (person.own.length) person.own[0].maxLevel = random(4)
  }
  compareAll()
})

it('drops malformed incoming entries before sorting', () => {
  const valid = card('a'.repeat(32))
  expect(readSummary({cards:[null,{},valid,{ ...valid, level:4 }]}).cards).toEqual([valid])
})

it('counts one code once via the closest of Rahul and Suresh', () => {
  const inbox: Records = new Map([
    ['Rahul', { cards: [{...card('same'),level:3}], discounts: [] }],
    ['Suresh', { cards: [{...card('same'),level:2}], discounts: [] }],
  ])
  expect(search(inbox,new Set())).toEqual([{...card('same'),level:2,friend:'Suresh'}])
  expect(search(inbox,new Set(['same']))).toEqual([])
})
