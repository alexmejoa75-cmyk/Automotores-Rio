'use client'
import { createContext, useContext, type ReactNode } from 'react'
import type { Settings } from '@/lib/settings'

const Ctx = createContext<Settings | null>(null)
export function SettingsProvider({ value, children }: { value: Settings; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useSettings() {
  const s = useContext(Ctx)
  if (!s) throw new Error('SettingsProvider faltante')
  return s
}
