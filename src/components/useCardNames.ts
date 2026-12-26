import { useEffect, useState } from 'react'
import type { AccountService } from '../data/contracts'
export function useCardNames(service: AccountService) {
  const [names, setNames] = useState<string[]>([])
  useEffect(() => service.watchCardNames(setNames), [service])
  return names
}
