export const kpis = [
  { label: 'Actieve producten', value: '12.482', delta: '+4.1% m/m' },
  { label: 'Completeness', value: '78%', delta: '+6% in 30d' },
  { label: 'Validatiefouten', value: '146', delta: '-18% in 7d', tone: 'warn' as const },
  { label: 'Partner requests', value: '7', delta: '3 nieuw', tone: 'info' as const },
  { label: 'DPP ontbreekt (verplicht)', value: '82', delta: 'Top categorie: 3', tone: 'warn' as const },
  { label: 'Certificaten vervallen', value: '9', delta: 'Binnen 30 dagen', tone: 'crit' as const },
] as const

export type Tone = 'default' | 'info' | 'warn' | 'crit'

export const actions = [
  {
    id: 'a1',
    severity: 'Critical',
    title: 'OSPI-code checksum mismatch',
    meta: '12 producten • Category BBBBBB: ELEC01',
    cta: 'Fix nu',
  },
  {
    id: 'a2',
    severity: 'High',
    title: 'Verplichte attributen ontbreken',
    meta: '34 producten • Attributenset: ETIM-like Pump',
    cta: 'Bekijk lijst',
  },
  {
    id: 'a3',
    severity: 'Medium',
    title: 'Partner vraagt toegang tot “Documents”',
    meta: 'Groothandel X • 2 entiteiten',
    cta: 'Review',
  },
  {
    id: 'a4',
    severity: 'Low',
    title: 'Mogelijke duplicaten gedetecteerd',
    meta: '18 candidates • 6 met hoge confidence',
    cta: 'Start review',
  },
] as const

export const qualityBreakdown = [
  { label: 'Basisinfo', value: 0.92 },
  { label: 'Attributen', value: 0.71 },
  { label: 'Media', value: 0.64 },
  { label: 'Documenten', value: 0.58 },
  { label: 'Certificaten', value: 0.81 },
  { label: 'DPP', value: 0.49 },
] as const

export const partnerActivity = [
  { id: 'p1', text: 'Retailer Y onboarded 1 nieuwe entiteit', time: '2u geleden' },
  { id: 'p2', text: 'Groothandel X vraagt extra fields: “Documents”', time: '5u geleden' },
  { id: 'p3', text: 'App Z gebruikt jouw open API (2.3k calls)', time: 'gisteren' },
] as const
