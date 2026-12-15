/**
 * Types for the parts of the OSPI API (`sdk/openapi.json` in BrickeVD/ospi-rust, v0.4.0)
 * that ProductDB uses. Field names follow the API exactly.
 */

export type OspiErrorBody = {
  code: string
  message: string
  field?: string | null
  details?: unknown
  requestId?: string | null
}

export type CompanyView = {
  id: string
  businessId: string
  legalName: string
  tradeName?: string | null
  country: string
  roles: string[]
  requireMfa: boolean
  listedInDirectory: boolean
  vatNumber?: string | null
  website?: string | null
  parentCompanyId?: string | null
  createdAt: string
  updatedAt: string
}

export type MyMembershipView = {
  companyId: string
  businessId: string
  legalName: string
  status: string
  roles: string[]
  lastUsedAt?: string | null
}

export type AuthResponse = {
  accessToken: string
  tokenType: string
  expiresIn: number
  refreshToken: string
  sessionId: string
  userId: string
  company: CompanyView
  memberships: MyMembershipView[]
}

export type MfaChallenge = {
  mfaRequired: true
  challengeToken: string
  expiresIn: number
}

export type LoginResult = AuthResponse | MfaChallenge

export type MeView = {
  userId: string
  companyId: string
  permissions: string[]
  sessionId?: string | null
  apiKeyId?: string | null
}

export type ProductStatus = 'CONCEPT' | 'ACTIVE' | 'END_OF_LIFE'

export type ProductView = {
  id: string
  ospiId: string
  name: string
  description?: string | null
  /** The brand it is sold under (variants without one use their product's). */
  brand?: string | null
  /** ISO countries it is sold in; empty = not limited. */
  salesMarkets?: string[]
  categoryCode: string
  categoryNames?: Record<string, string> | null
  companyCode: string
  companyProductId: string
  variantCode: string
  parentId?: string | null
  status: ProductStatus
  version: number
  archivedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type PageMeta = { page: number; pageSize: number; total: number }

export type ProductPage = { data: ProductView[]; meta: PageMeta }

export type Completeness = {
  categoryCode: string
  required: number
  filledRequired: number
  percent: number
  missingRequired: string[]
  missingRecommended: string[]
  outdated: string[]
}

export type ProductAttributes = {
  productId: string
  ospiId: string
  version: number
  attributes: Record<string, unknown>
  completeness: Completeness
}

/** One shared attribute an OSPI category (or one of its ancestors) asks for. */
export type CategoryRequirement = {
  attribute: string
  requirement: 'REQUIRED' | 'RECOMMENDED' | 'OPTIONAL' | string
  names: Record<string, string> | null
  dataType: string
  enumValues?: string[] | null
  dimension?: string | null
  unit?: string | null
  fromCategory?: string | null
  /** The section (theme) it belongs to, e.g. "communication"; the form groups by it. */
  section?: string | null
  sectionNames?: Record<string, string> | null
  sectionOrder?: number | null
}

export type RegisterProduct = {
  name: string
  categoryCode: string
  companyCode?: string | null
  companyProductId?: string | null
  description?: string | null
}

export type CompanyCodeView = {
  id: string
  code: string
  status: 'ACTIVE' | 'RETIRED' | string
  createdAt: string
  retiredAt?: string | null
}

export type PlatformCategory = {
  id: string
  code: string
  ospiCode?: string | null
  name: string
  names: Record<string, string>
  status: string
  parentId?: string | null
  dppRequired: boolean
  dppDeadline?: string | null
  productCount: number
}

export function isMfaChallenge(r: LoginResult): r is MfaChallenge {
  return (r as MfaChallenge).mfaRequired === true
}

// ---- Phase 2: developers, partners, inbox, documents ----

export type ApiKeyView = {
  id: string
  name: string
  prefix: string
  permissions: string[]
  createdBy: string
  createdAt: string
  expiresAt?: string | null
  lastUsedAt?: string | null
  revokedAt?: string | null
}

export type CreatedApiKey = { key: string; apiKey: ApiKeyView }

export type WebhookView = {
  id: string
  url: string
  description?: string | null
  eventTypes: string[]
  active: boolean
  createdAt: string
  updatedAt: string
}

export type WebhookWithSecret = WebhookView & { secret: string }

export type EventTypeView = { type: string; version: number }

export type PartnerSide = 'SUPPLIER' | 'CUSTOMER'
export type PartnerAction = 'ACCEPT' | 'REJECT' | 'WITHDRAW' | 'SUSPEND' | 'RESUME' | 'TERMINATE'

export type PartnerConnectionView = {
  id: string
  partner: { companyId: string; businessId: string; name: string; country: string }
  ourSide: PartnerSide
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED' | 'WITHDRAWN' | 'TERMINATED' | string
  requestedByUs: boolean
  suspendedByUs: boolean
  message?: string | null
  reason?: string | null
  createdAt: string
  respondedAt?: string | null
  endedAt?: string | null
  allowedActions: PartnerAction[]
}

export type InvitationView = {
  id: string
  email: string
  ourSide: PartnerSide
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED' | string
  message?: string | null
  createdAt: string
  expiresAt: string
  acceptedAt?: string | null
  connectionId?: string | null
}

export type InvitationCreated = {
  invitation: InvitationView
  token: string
  inviteUrl: string
  emailQueued: boolean
}

export type NotificationView = {
  id: string
  kind: string
  title: string
  body?: string | null
  data: Record<string, unknown>
  entityType?: string | null
  entityId?: string | null
  readAt?: string | null
  createdAt: string
}

export type DataProposal = {
  id: string
  productId: string
  productName: string
  ospiId?: string | null
  ownerCompanyId: string
  ownerCompanyName: string
  proposerCompanyId: string
  proposerCompanyName: string
  fieldKey: string
  currentValue?: unknown
  proposedValue: unknown
  reason?: string | null
  status: 'PENDING' | 'IN_REVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | string
  decisionReason?: string | null
  decidedAt?: string | null
  createdAt: string
}

export type DocumentView = {
  id: string
  kind: string
  title: string
  filename: string
  contentType: string
  sizeBytes: number
  sha256: string
  audience: 'PUBLIC' | 'RESTRICTED' | string
  language?: string | null
  productId?: string | null
  publicUrl?: string | null
  removedAt?: string | null
  /** Position among the product's images on the passport page (null: after those set). */
  sortOrder?: number | null
  replacedBy?: string | null
  replacesId?: string | null
  /** Product versions it applies to (null = open on that side). */
  revisionFrom?: number | null
  revisionTo?: number | null
  createdAt: string
  updatedAt: string
}

/** A certificate record (OSPI /certificates): what the passport page shows under Certificaten. */
export type CertificateView = {
  id: string
  productId?: string | null
  batchId?: string | null
  serialId?: string | null
  documentId?: string | null
  kind: string
  scheme: string
  issuer?: string | null
  reference?: string | null
  scope?: string | null
  issuedOn?: string | null
  validFrom?: string | null
  validUntil?: string | null
  statedBy: 'SELF_DECLARED' | 'THIRD_PARTY' | string
  visibility: 'PRIVATE' | 'PARTNERS' | 'PUBLIC' | string
  status: string
  revisionFrom?: number | null
  revisionTo?: number | null
  evidenceUrl?: string | null
  version: number
  createdAt: string
}

export type DocumentPage = { data: DocumentView[]; meta: PageMeta }

export const DOCUMENT_KINDS = [
  'DATASHEET',
  'MANUAL',
  'SAFETY_DATA_SHEET',
  'DECLARATION_OF_CONFORMITY',
  'CERTIFICATE',
  'INSTALLATION_GUIDE',
  'WARRANTY',
  'TEST_REPORT',
  'IMAGE',
  'SOFTWARE',
  'CAD',
  'VIDEO',
  'TRAINING',
  'OTHER',
] as const

// ---- Phase 3: settings, audit, compliance ----

export type MemberView = {
  userId: string
  membershipId: string
  email: string
  displayName: string
  status: 'ACTIVE' | 'INVITED' | 'DISABLED' | string
  roles: string[]
  createdAt: string
}

export type RoleView = { id: string; name: string; system: boolean; permissions: string[] }

export type MfaStatus = { enabled: boolean; enabledAt?: string | null; pending: boolean; recoveryCodesLeft: number }

export type SessionView = {
  id: string
  companyId: string
  createdAt: string
  lastUsedAt: string
  expiresAt: string
  mfa: boolean
  current: boolean
  userAgent?: string | null
}

export type OspiEvent = {
  id: string
  type: string
  sequence: number
  occurredAt: string
  companyId: string
  resource?: { type: string; id?: string | null } | null
  subject?: { type: string; id?: string | null } | null
  source?: { actorId?: string | null; apiKeyId?: string | null; organizationId: string; systemId: string } | null
  data?: unknown
}

export type EventFeed = { data: OspiEvent[]; nextAfter?: number | null }

export type PassportIssue = { path: string; code: string; message: string; severity: string; layer: string }

export type PassportVersionView = {
  version: number
  status: 'DRAFT' | 'PUBLISHED' | 'SUPERSEDED' | 'SUSPENDED' | string
  data: Record<string, unknown>
  publishedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type PassportView = {
  id: string
  productId: string
  ospiId: string
  profile: { code: string; version: number }
  discoverable: boolean
  publicUrl: string
  draft?: PassportVersionView | null
  published?: PassportVersionView | null
  validation?: {
    publishable: boolean
    errors: PassportIssue[]
    warnings: PassportIssue[]
    completeness: { requiredFilled: number; requiredTotal: number; filled: number; total: number; percent: number }
  } | null
  createdAt: string
  updatedAt: string
}

export type DppTypeSpec = { dataType: string; rules?: Record<string, any> }
export type DppField = {
  key: string
  label: Record<string, string>
  description?: Record<string, string> | null
  spec: DppTypeSpec
  required: boolean
  audience: 'PUBLIC' | 'RESTRICTED' | string
}
export type DppSection = { key: string; label: Record<string, string>; fields: DppField[] }
export type DppProfileView = {
  code: string
  version: number
  status: string
  definition: { code: string; version: number; name: Record<string, string>; sections: DppSection[] }
}

export type BatchView = {
  id: string
  productId: string
  number: string
  reference: string
  lotReference?: string | null
  producedFrom?: string | null
  producedTo?: string | null
  quantity?: number | null
  unit?: string | null
  notes?: string | null
  createdAt: string
}

export type SerialView = {
  id: string
  productId: string
  number: string
  reference: string
  serialReference?: string | null
  batchNumber?: string | null
  producedAt?: string | null
  createdAt: string
}

export type ProductVersionSummary = {
  version: number
  change: string
  changedBy?: string | null
  apiKeyId?: string | null
  createdAt: string
}

export type StatusChangeView = {
  fromStatus?: ProductStatus | null
  toStatus: ProductStatus
  changedBy?: string | null
  reason?: string | null
  changedAt: string
}

export type OfferView = {
  id: string
  productId: string
  productCode: string
  currency: string
  unit: string
  listPriceMinor?: number | null
  minOrderQty: number
  leadTimeDays?: number | null
  validFrom?: string | null
  validUntil?: string | null
  visibleTo: string
  priceVisibleTo: string
  /** Standard price for companies that are not your customer (urgent orders). */
  nonCustomerPriceMinor?: number | null
  /** Whether the product's OSPI category allows non-customer orders (set by OSPI admins). */
  nonCustomerOrdersAllowed?: boolean
  vatRatePercent?: number | null
  status: string
  customerTerms: number
  version?: number
  updatedAt: string
}

/** One recommended consumer price (incl. VAT); no country = every market without its own. */
export type RecommendedPrice = { currency: string; country?: string | null; priceMinor: number; vatRatePercent?: number | null }
export type RecommendedPrices = { productCode: string; visibleTo: 'NETWORK' | 'PUBLIC' | string; prices: RecommendedPrice[] }

export type PriceRuleMethod = 'DISCOUNT' | 'FIXED' | 'RRP_MARGIN' | 'MARKUP'

/** A seller's price rule for its customers (GET /price-rules). */
export type PriceRuleView = {
  id: string
  customerId?: string | null
  customerName?: string | null
  customerBusinessId?: string | null
  customerRole?: string | null
  categoryCode?: string | null
  categoryNames?: Record<string, string> | null
  brand?: string | null
  productId?: string | null
  productCode?: string | null
  productName?: string | null
  currency?: string | null
  method: PriceRuleMethod
  percent?: number | null
  priceMinor?: number | null
  validFrom?: string | null
  validUntil?: string | null
  note?: string | null
  updatedAt: string
}

export type PriceRuleOptions = {
  customers: { companyId: string; name: string; businessId: string; roles: string[] }[]
  categories: { value: string; label: string }[]
  brands: string[]
}

/** GET /prices, /price-rules/preview: one seller's price for a product. */
export type PriceLine = {
  offerId: string
  seller: { companyId: string; name: string; businessId: string }
  own: boolean
  partner: boolean
  currency: string
  unit: string
  quantity: number
  priceBasis: string
  unitPriceMinor?: number | null
  listUnitPriceMinor?: number | null
  priceRule?: { id: string; method: PriceRuleMethod; percent?: number | null } | null
  netMinor?: number | null
  vatRatePercent?: number | null
  minOrderQty: number
  orderable: boolean
  violations: string[]
  recommendedRetailMinor?: number | null
  recommendedRetailVatPercent?: number | null
  retailMarginPercent?: number | null
}

/** GET /supplier-prices: what a supplier offers you, with your price. */
export type SupplierPrice = {
  productId: string
  productCode: string
  productName: string
  brand?: string | null
  categoryCode: string
  categoryNames?: Record<string, string> | null
  price: PriceLine
}

/** Producer content for sellers (GET /content): blog posts, reviews, news, how-tos, videos. */
export type ContentItem = {
  id: string
  kind: 'BLOG' | 'REVIEW' | 'NEWS' | 'HOWTO' | 'VIDEO' | 'OTHER' | string
  title: string
  summary: string | null
  body: string
  language: string
  coverImageUrl: string | null
  canonicalUrl: string | null
  videoUrl: string | null
  authorName: string | null
  sourceName: string | null
  rating: number | null
  tags: string[]
  productCodes: string[]
  status: 'DRAFT' | 'PUBLISHED' | 'WITHDRAWN' | string
  version: number
  publishedAt: string | null
  withdrawnAt: string | null
  createdAt: string
  updatedAt: string
}

// ── Branded passport page (OSPI ADR-R360) ──

export type BrandingView = {
  displayName?: string | null
  logoDocumentId?: string | null
  logoUrl?: string | null
  primaryColor: string
  accentColor?: string | null
  headerStyle: 'LIGHT' | 'DARK' | 'BRAND' | string
  websiteUrl?: string | null
  supportEmail?: string | null
  supportPhone?: string | null
  supportUrl?: string | null
  footerText?: string | null
  updatedAt?: string | null
}

export type MaintenanceTask = {
  title: string
  description?: string | null
  intervalMonths?: number | null
  intervalHours?: number | null
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | string | null
}

export type PageDetails = {
  productId: string
  subtitle?: string | null
  series?: string | null
  warrantyMonths?: number | null
  expectedLifeYears?: number | null
  highlightAttributes: string[]
  showSpecifications: boolean
  recyclabilityPercent?: number | null
  recycledContentPercent?: number | null
  repairabilityScore?: number | null
  showCarbonFootprint: boolean
  endOfLife?: string | null
  maintenancePlan: MaintenanceTask[]
  /** Short statements, e.g. "Vrij van PFAS" (ADR-R362). */
  sustainabilityFeatures?: string[]
  links?: PageLink[]
  /** Show the composition of the current published revision on the page. */
  showComposition?: boolean
  food?: FoodInfo | null
  careInstructions?: string[]
  updatedAt?: string | null
}

export type PageLink = { title: string; url: string; kind?: string | null; language?: string | null }

export type Nutrition = {
  basis?: '100g' | '100ml' | string | null
  energyKj?: number | null
  energyKcal?: number | null
  fat?: number | null
  saturatedFat?: number | null
  carbohydrates?: number | null
  sugars?: number | null
  fibre?: number | null
  protein?: number | null
  salt?: number | null
}

export type FoodInfo = {
  ingredients?: string | null
  allergens: string[]
  mayContain: string[]
  nutrition?: Nutrition | null
  storage?: string | null
}

// ---- Composition per revision (ADR-R029) and the calculation engine (ADR-R031) ----

export type RevisionView = {
  id: string
  number: number
  label?: string | null
  status: 'DRAFT' | 'PUBLISHED' | string
  current: boolean
  publishedAt?: string | null
  createdAt: string
}

export type CompositionLine = {
  id?: string
  position?: number
  kind: 'PRODUCT' | 'MATERIAL' | 'REMAINDER' | string
  componentCode?: string | null
  componentRevision?: number | null
  materialName?: string | null
  materialReference?: string | null
  supplierName?: string | null
  manufacturerName?: string | null
  remainderType?: string | null
  quantity?: number | null
  unit?: string | null
  percentage?: number | null
  basis?: string | null
  basisNote?: string | null
  note?: string | null
}

export type CompositionView = {
  revisionId: string
  revisionNumber: number
  status: string
  lines: CompositionLine[]
  totals: { basis: string; percentage: number }[]
  issues: { severity: 'ERROR' | 'WARNING' | string; code: string; message: string; position?: number | null }[]
  publishable: boolean
}

export type EmissionFactor = {
  id: string
  sourceId: string
  sourceName: string
  sourceVersion: string
  scope: 'PLATFORM' | 'COMPANY' | string
  indicator: string
  activity: string
  name: string
  reference?: string | null
  unit: string
  value: number
  geography?: string | null
  referenceYear?: number | null
  dataQuality?: number | null
}

export type EmissionFactorSource = {
  id: string
  scope: 'PLATFORM' | 'COMPANY' | string
  name: string
  publisher?: string | null
  version: string
  license?: string | null
  factorCount: number
}

export type CalculationInputs = {
  methodology?: string | null
  materials: { material: string; factorId: string }[]
  processes: { name: string; quantity: number; unit: string; factorId: string }[]
  transport: { name: string; mode?: string | null; distanceKm: number; massKg: number; factorId: string }[]
  shipmentTransport?: { mode?: string | null; factorId: string }[]
}

export type InputsView = { productId: string; version: number; inputs: CalculationInputs; updatedAt?: string | null }

export type CalculationView = {
  id: string
  revisionNumber: number
  kind: 'DECLARED' | 'ACTUAL' | string
  status: 'CALCULATED' | 'PUBLISHED' | 'SUPERSEDED' | 'WITHDRAWN' | string
  indicator: string
  functionalUnit: string
  result: number
  unit: string
  completeness: number
  methodology: string
  lines: { source: string; name: string; quantity?: number | null; unit?: string | null; contribution?: number | null; status: string; reason?: string | null }[]
  missing: { source: string; name: string; reason?: string | null }[]
  /** Per life-cycle stage: INCLUDED, EXCLUDED (with reason) or UNKNOWN (ADR-R050). */
  stages?: { stage: string; status: 'INCLUDED' | 'EXCLUDED' | 'UNKNOWN' | string; result: number; missing: number; reason?: string | null }[] | null
  /** CRADLE_TO_GRAVE, CRADLE_TO_GATE or PARTIAL. */
  boundary?: string | null
  calculatedAt: string
  publishedAt?: string | null
}

export type RelationshipView = {
  id: string
  type: string
  other: { id?: string | null; ospiId: string; name: string; status: string; companyName: string; own: boolean }
  visibility: 'PUBLIC' | 'PRIVATE'
  quantity?: number | null
  note?: string | null
  serviceLifeMonths?: number | null
  partGroup?: string | null
  unit?: string | null
  statedBy: string
  mine: boolean
  createdAt: string
}

export type ItemOwnerView = {
  id: string
  ownerName: string
  contactName?: string | null
  since: string
  until?: string | null
  verified: boolean
  recordedBy: string
  mine: boolean
  createdAt: string
}

export type ItemMaintenanceView = {
  id: string
  kind: string
  status: 'PLANNED' | 'DONE' | 'CANCELLED' | string
  title: string
  description?: string | null
  performedOn?: string | null
  plannedOn?: string | null
  nextDueOn?: string | null
  technicianName?: string | null
  priority: string
  recordedBy: string
  mine: boolean
  createdAt: string
  updatedAt: string
}
