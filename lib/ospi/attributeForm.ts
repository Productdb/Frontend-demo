/**
 * Turning OSPI attribute values into form text and back. OSPI stores a value as
 * `{"value": …}`, and a MEASUREMENT as `{"value": n, "unit": "W"}`.
 */

export type EditableAttribute = {
  code: string
  name: string
  requirement: string
  fromCategory?: string | null
  dataType: string
  unit?: string | null
  /** ENUM: allowed codes, with names when OSPI has them. */
  options?: { code: string; name: string }[]
  /** The text shown in the input. */
  input: string
  /** The value comes from the head product (variants only). */
  inherited: boolean
  /** Section (theme) code and display name; null when the attribute has none. */
  section?: string | null
  sectionName?: string | null
  sectionOrder?: number | null
}

export function inputOf(v: unknown): string {
  if (v === null || v === undefined) return ''
  if (typeof v === 'object' && !Array.isArray(v)) {
    const o = v as Record<string, unknown>
    if ('value' in o) return inputOf(o.value)
    // Translated text: Dutch, else English, else the first language.
    const t = o.nl ?? o.en ?? Object.values(o)[0]
    return typeof t === 'string' ? t : JSON.stringify(v)
  }
  if (Array.isArray(v)) return v.map(inputOf).join(', ')
  return String(v)
}

/** Form text → what PUT /products/{id}/attributes takes; null removes the value. */
export function wireOf(a: Pick<EditableAttribute, 'dataType' | 'unit'>, text: string): unknown {
  const t = text.trim()
  if (t === '') return null
  switch (a.dataType) {
    case 'BOOLEAN':
      return { value: t === 'true' }
    case 'INTEGER':
      return { value: Number.isFinite(Number(t)) ? Math.trunc(Number(t)) : t }
    case 'DECIMAL': {
      const n = Number(t.replace(',', '.'))
      return { value: Number.isFinite(n) ? n : t }
    }
    case 'MEASUREMENT': {
      const n = Number(t.replace(',', '.'))
      return { value: Number.isFinite(n) ? n : t, unit: a.unit ?? undefined }
    }
    default:
      return { value: t }
  }
}
