/** Labels shared by the pricing page (server) and its forms (client). */

export const ROLE_LABELS: Record<string, string> = {
  DISTRIBUTOR: 'alle groothandels',
  RETAILER: 'alle retailers',
  MANUFACTURER: 'alle producenten',
  SERVICE_PROVIDER: 'alle dienstverleners',
}

export const METHOD_LABELS: Record<string, string> = {
  DISCOUNT: 'Korting op de basisprijs',
  FIXED: 'Vaste inkoopprijs (één product)',
  RRP_MARGIN: 'Marge op de adviesprijs',
  MARKUP: 'Opslag op mijn inkoopprijs',
}

export const METHOD_HINTS: Record<string, string> = {
  DISCOUNT: 'Percentage van je basisprijs (of staffelprijs) af. Bv. 15 = 15 % korting.',
  FIXED: 'Een vaste prijs excl. btw voor één product, voor deze afnemer(s).',
  RRP_MARGIN: 'De afnemer betaalt de adviesprijs excl. btw min deze marge. Bv. 35 = retailer houdt 35 % marge.',
  MARKUP: 'Voor wederverkoop: je eigen inkoopprijs bij je leverancier plus dit percentage.',
}

export const money = (minor: number | null | undefined, currency = 'EUR') =>
  minor == null ? '—' : new Intl.NumberFormat('nl-BE', { style: 'currency', currency }).format(minor / 100)

export const BASIS_LABELS: Record<string, string> = {
  LIST: 'Basisprijs',
  QUANTITY_BREAK: 'Staffelprijs',
  CUSTOMER_PRICE: 'Eigen prijs op het aanbod',
  CUSTOMER_DISCOUNT: 'Korting op het aanbod',
  PARTNER_RULE: 'Prijsregel',
  NON_CUSTOMER: 'Prijs voor niet-klanten',
  ON_REQUEST: 'Op aanvraag',
  HIDDEN: 'Niet gedeeld',
}


/** How a buyer sees the rule that made its price. */
export function ruleBadge(rule: { method: string; percent?: number | null }): string {
  const p = rule.percent != null ? `${rule.percent.toLocaleString('nl-BE')} %` : ''
  switch (rule.method) {
    case 'DISCOUNT':
      return `${p} korting op basisprijs`
    case 'FIXED':
      return 'Afgesproken vaste prijs'
    case 'RRP_MARGIN':
      return `${p} marge op adviesprijs`
    case 'MARKUP':
      return `Inkoop + ${p}`
    default:
      return rule.method
  }
}
