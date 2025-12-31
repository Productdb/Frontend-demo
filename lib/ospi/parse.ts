export type ParsedOspi = {
  prefix: string
  company?: string
  category?: string
  productId?: string
  variantOrSeries?: string
  version?: string
  checksum?: string
  headCode?: string
}

/**
 * Parses an OSPI code.
 *
 * Full: OSPI-ACME-123456-PROD01-98765432-1-487
 * Head: OSPI-ACME-123456-PROD01
 */
export function parseOspiCode(input: string): ParsedOspi {
  const raw = (input || '').trim()
  const parts = raw.split('-').filter(Boolean)

  const prefix = parts[0] || ''
  const company = parts[1]
  const category = parts[2]
  const productId = parts[3]
  const variantOrSeries = parts[4]
  const version = parts[5]
  const checksum = parts[6]

  const headCode = prefix && company && category && productId ? [prefix, company, category, productId].join('-') : undefined

  return {
    prefix,
    company,
    category,
    productId,
    variantOrSeries,
    version,
    checksum,
    headCode,
  }
}
