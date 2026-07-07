# AMC MEP 24x7 Appwrite Schema

Use the AMC MEP 24x7 Appwrite project for the MVP.

Project:

- Endpoint: `https://fra.cloud.appwrite.io/v1`
- Project ID: `680b2b830035595d7746`
- Project name: `SHREE GANESH ENTERPRIESES`
- Database ID: `680b2cfb002805548743`

## Collections

### `search_documents`

- `title` string, required, 256
- `url` url, required
- `domain` string, required, 128
- `snippet` string, required, 1024
- `content` string, optional, 65535
- `vertical` enum: `web`, `images`, `videos`, `news`, `maps`, `shopping`, `scholar`, `finance`
- `language` string, required, 16
- `region` string, required, 64
- `rankScore` float, required
- `freshnessScore` float, required
- `authorityScore` float, required
- `indexedAt` datetime, required
- `safeSearch` enum: `strict`, `moderate`, `off`

Indexes: fulltext `content`, key `vertical`, key `language`, key `region`, descending key `rankScore`.

### `search_queries`

- `query` string, required, 512
- `vertical` string, required, 32
- `region` string, required, 64
- `language` string, required, 16
- `resultCount` integer, required
- `latencyMs` integer, required
- `userId` string, optional, 64

Indexes: key `query`, key `vertical`, descending key `$createdAt`.

### `user_profiles`

- `userId` string, required, 64
- `displayName` string, required, 128
- `plan` enum: `free`, `pro`, `ultimate`, `enterprise`
- `region` string, required, 64
- `safeSearch` enum: `strict`, `moderate`, `off`
- `aiQueriesUsedToday` integer, required

### `service_registry`

- `domain` string, required, 128
- `service` string, required, 128
- `description` string, required, 512
- `group` enum: `Search`, `AI`, `Productivity`, `Developer`
- `status` enum: `planned`, `building`, `ready`

### Existing business collections

### `administrators`

Collection ID: `681c97fa003d57ddf43d`

Purpose: business owners, listed businesses, and administrator-managed public business profiles.

### `providers`

Collection ID: `680b308e002ef25fd54b`

Purpose: partners who work with an administrator's business. Providers are part of, assigned to, or operating under an administrator business rather than being treated as separate public business owners by default.

### `clients`

Collection ID: `680b30be0039f9a1d03e`

Purpose: normal users who search, save preferences, and use marketplace/customer flows.

### `business_domains`

- `businessId` string, required, 64
- `ownerUserId` string, required, 64
- `domain` string, required, 255
- `hostname` string, required, 255
- `connectionType` enum: `website_link`, `amcmep_profile`, `amcmep_subdomain`, `custom_subdomain`, `custom_root_domain`
- `status` enum: `pending`, `verifying`, `active`, `failed`, `suspended`
- `verificationToken` string, required, 128
- `dnsTarget` string, optional, 255
- `sslStatus` enum: `not_required`, `pending`, `active`, `failed`
- `verifiedAt` datetime, optional
- `lastCheckedAt` datetime, optional

Indexes: unique `domain`, unique `hostname`, key `businessId`, key `ownerUserId`, key `status`.

### `search_suggestions`

- `label` string, required, 160
- `mode` enum: `all`, `businesses`, `marketplace`, `products`, `services`, `images`, `videos`, `news`, `maps`
- `weight` integer, required
- `active` boolean, required

Indexes: key `mode`, key `active`, descending key `weight`.

### `marketplace_items`

- `providerId` string, required, 64; this is the partner/provider record connected to the administrator business
- `businessId` string, optional at database level, but required for any public active marketplace item
- `title` string, required, 180
- `category` string, required, 120
- `description` string, required, 2000
- `location` string, optional, 160
- `websiteUrl` url, optional
- `status` enum: `draft`, `active`, `paused`, `rejected`
- `rankScore` float, required

Indexes: fulltext `title` and `description`, key `providerId`, key `businessId`, key `category`, key `status`, descending key `rankScore`.

Relationship rule: public marketplace items should resolve back to the administrator business listing. The provider/partner may manage or fulfill the item, but the business identity belongs to the linked administrator business.

## Storage Buckets

### `amcmep_drive`

Use this for Drive-style file storage, previews, OCR sources, and document imports. Keep bucket permissions user-scoped by default and issue share links through server routes.
