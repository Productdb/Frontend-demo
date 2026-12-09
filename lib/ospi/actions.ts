import { unstable_rethrow } from 'next/navigation'
import { OspiError } from './client'

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string }

/** Run an OSPI write from a server action; OSPI's own error message goes back to the form. */
export async function attempt<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() }
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof OspiError) {
      if (e.status === 403) return { ok: false, error: 'Je hebt hiervoor geen toestemming in dit bedrijf.' }
      if (e.status === 429) return { ok: false, error: 'Even te veel verzoeken. Probeer het zo opnieuw.' }
      return { ok: false, error: e.message }
    }
    return { ok: false, error: 'OSPI is niet bereikbaar. Probeer later opnieuw.' }
  }
}

export function text(form: FormData, key: string): string | null {
  const v = form.get(key)
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null
}
