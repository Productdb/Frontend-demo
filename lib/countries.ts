/**
 * Countries grouped by continent, for sales markets and per-country recommended retail prices.
 * Codes are ISO 3166-1 alpha-2; names come from the browser/runtime in Dutch.
 */
export const CONTINENTS: { key: string; label: string; countries: string[] }[] = [
  {
    key: 'EU',
    label: 'Europa',
    countries: [
      'AD', 'AL', 'AT', 'BA', 'BE', 'BG', 'BY', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FO', 'FR', 'GB', 'GI', 'GR',
      'HR', 'HU', 'IE', 'IS', 'IT', 'LI', 'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'RS',
      'SE', 'SI', 'SK', 'SM', 'UA', 'VA', 'XK',
    ],
  },
  {
    key: 'NA',
    label: 'Noord- en Midden-Amerika',
    countries: ['CA', 'US', 'MX', 'GT', 'BZ', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'HT', 'JM', 'BS', 'BB', 'TT', 'PR', 'GL'],
  },
  { key: 'SA', label: 'Zuid-Amerika', countries: ['AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'GY', 'PE', 'PY', 'SR', 'UY', 'VE'] },
  {
    key: 'AS',
    label: 'Azië en Midden-Oosten',
    countries: [
      'AE', 'AF', 'AM', 'AZ', 'BD', 'BH', 'BN', 'BT', 'CN', 'GE', 'HK', 'ID', 'IL', 'IN', 'IQ', 'IR', 'JO', 'JP', 'KG', 'KH',
      'KR', 'KW', 'KZ', 'LA', 'LB', 'LK', 'MM', 'MN', 'MO', 'MV', 'MY', 'NP', 'OM', 'PH', 'PK', 'QA', 'SA', 'SG', 'SY', 'TH',
      'TJ', 'TM', 'TR', 'TW', 'UZ', 'VN', 'YE',
    ],
  },
  {
    key: 'AF',
    label: 'Afrika',
    countries: [
      'AO', 'BF', 'BI', 'BJ', 'BW', 'CD', 'CF', 'CG', 'CI', 'CM', 'CV', 'DJ', 'DZ', 'EG', 'ER', 'ET', 'GA', 'GH', 'GM', 'GN',
      'GQ', 'GW', 'KE', 'KM', 'LR', 'LS', 'LY', 'MA', 'MG', 'ML', 'MR', 'MU', 'MW', 'MZ', 'NA', 'NE', 'NG', 'RW', 'SC', 'SD',
      'SL', 'SN', 'SO', 'SS', 'ST', 'SZ', 'TD', 'TG', 'TN', 'TZ', 'UG', 'ZA', 'ZM', 'ZW',
    ],
  },
  { key: 'OC', label: 'Oceanië', countries: ['AU', 'NZ', 'FJ', 'PG', 'NC', 'PF', 'WS', 'TO', 'VU', 'SB'] },
]

/** The 27 EU member states, for a one-click "EU" selection. */
export const EU27 = [
  'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK',
]

let names: Intl.DisplayNames | null = null

export function countryName(code: string): string {
  try {
    names ??= new Intl.DisplayNames(['nl'], { type: 'region' })
    return names.of(code) ?? code
  } catch {
    return code
  }
}

export function continentOf(code: string): string | undefined {
  return CONTINENTS.find(c => c.countries.includes(code))?.key
}
