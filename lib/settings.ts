import 'server-only'
import { cache } from 'react'
import { SITE } from './site'
import { isSupabaseConfigured } from './supabase/env'
import { supabasePublic } from './supabase/server'

export type Hours = { days: string; open: string; close: string; schema: string[] }
export type Settings = {
  phoneDisplay: string; phoneE164: string; whatsappDisplay: string; whatsappE164: string; email: string
  instagram: string; facebook: string; hours: Hours[]; closedNote: string
  sellYourCar: boolean; financing: boolean; financingText: string | null; aboutText: string | null
}

export const DEFAULT_SETTINGS: Settings = {
  phoneDisplay: SITE.phoneDisplay, phoneE164: SITE.phoneE164, whatsappDisplay: SITE.whatsappDisplay, whatsappE164: SITE.whatsappE164,
  email: SITE.email, instagram: SITE.instagram, facebook: SITE.facebook, hours: SITE.hours.map((h) => ({ ...h, schema: [...h.schema] })),
  closedNote: SITE.closedNote, sellYourCar: SITE.features.sellYourCar, financing: SITE.features.financing, financingText: null, aboutText: null,
}

/** Datos comerciales editables desde /admin/ajustes. Sin Supabase, se usan los verificados de lib/site.ts. */
export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSupabaseConfigured) return DEFAULT_SETTINGS
  const { data } = await supabasePublic().from('site_settings').select('data').eq('id', 1).maybeSingle()
  return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) }
})
