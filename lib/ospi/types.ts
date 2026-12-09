/**
 * Types for the parts of the OSPI API (`sdk/openapi.json` in BrickeVD/ospi-rust, v0.4.0)
 * that ProductDB uses. Field names follow the API exactly.
 */

export type OspiErrorBody = {
  code: string
  message: string
  field?: string | null
  details?: Record<string, unknown> | null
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
  productCount: number
}

export function isMfaChallenge(r: LoginResult): r is MfaChallenge {
  return (r as MfaChallenge).mfaRequired === true
}
