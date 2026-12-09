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
 * Code spec v1 (ADR-R027): OSPI-[AAAA]-[BBBBBB]-[CCCCCCCC]-[DDDD]-[FFF]
 *   company code, category, product number, variant ("0000" = the product itself), checksum.
 * Head: OSPI-ACME-123456-PROD01
 * The older demo form with a version segment (OSPI-ACME-123456-PROD01-98765432-1-487) still parses.
 */
export function parseOspiCode(input: string): ParsedOspi {
  const raw = (input || '').trim()
  const parts = raw.split('-').filter(Boolean)

  const prefix = parts[0] || ''
  const company = parts[1]
  const category = parts[2]
  const productId = parts[3]
  const variantOrSeries = parts[4]
  const isSpecV1 = parts.length === 6
  const version = isSpecV1 ? undefined : parts[5]
  const checksum = isSpecV1 ? parts[5] : parts[6]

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
