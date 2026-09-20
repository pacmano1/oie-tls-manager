# OIE TLS Manager - Project Context

## Project Overview

A Mirth Connect plugin for managing TLS certificates. Provides both a Java Swing client UI (for Mirth Administrator) and a React web UI.

## Architecture

```
oie-tls-manager/
├── client/          # Java Swing UI for Mirth Administrator
├── server/          # Server-side plugin logic
├── shared/          # Shared models and interfaces
└── web-ui/          # React web application (future direction)
```

### Technology Stack

**Java (Plugin)**
- Mirth Connect plugin architecture
- Java Swing for client UI (MigLayout, JSplitPane)
- JAX-RS for REST APIs
- Lombok for boilerplate reduction

**Web UI**
- React 19, Vite 7
- MUI 7 (Material UI)
- Playwright for E2E testing

## Certificate Stores

1. **Native Java Certificate Store** (`native` tab)
   - Read-only system certificates from JVM
   - NOT stored in database
   - No backup/restore (it's the OS/JVM keystore)

2. **Additional Trusted Certificates** (`trusted` tab)
   - User-imported CA/server certificates
   - Stored in Mirth database
   - Supports backup/restore

3. **Local Key Pairs** (`private` tab)
   - mTLS client certificates with private keys
   - Stored in Mirth database
   - Supports backup/restore

## Key Implementation Details

### Certificate Storage Persistence

Certificates are stored using Mirth's `ConfigurationController.saveProperty()`.

**Important**: We use a separate category (`oie-tls-certificates`) instead of the plugin name to prevent certificate loss on plugin uninstall. Mirth explicitly deletes all properties where CATEGORY = plugin-name during uninstall.

See: `TLSPluginConstants.CERTIFICATE_STORAGE_CATEGORY`

Migration code exists in `DatabaseTrustStoreBackend.init()` to move data from old category to new.

### Backup/Restore

- **API Endpoints**: `/api/tlsmanager/backup` (GET), `/api/tlsmanager/restore` (POST)
- **Data Format**: JSON with `version`, `exportedAt`, `trustedCertificates`, `localCertificates`
- **Note**: `channelsInUse` is derived data and excluded from backups
- **Restore** updates both database AND in-memory keystores (no restart needed)
- **Only available** on trusted and private tabs (not native - it's read-only)

### Certificate Chain Handling

For mTLS client certificates, use `CertificateFactory.generateCertificates()` (plural) to parse the full chain, not `generateCertificate()` which only returns the first certificate.

### Web UI View Modes

- List view (table) and Grid view (cards)
- Default is **list** view
- Persisted in localStorage (`tls-manager-view-mode`)
- Both views use `data-testid` attributes for test stability

## Testing

### Playwright E2E Tests (Web UI)

```bash
cd web-ui
npm test              # Run all tests
npm run test:ui       # Interactive UI mode
npm run test:headed   # Run with browser visible
```

Test files:
- `login.spec.ts` - Authentication flows
- `certificate-import.spec.ts` - Import workflows
- `native-certificate-store.spec.ts` - Native store tab
- `additional-trusted-certs.spec.ts` - Trusted store tab
- `backup-restore.spec.ts` - Backup/restore functionality

### Test Selectors

Use `data-testid` attributes for view-agnostic selectors:
- `certificate-item-{alias}` - Certificate card or table row
- `view-details-{alias}` - View details button
- `edit-alias-{alias}` - Edit alias button
- `remove-{alias}` - Remove button

### Java Unit Tests

```bash
cd server && mvn test
```

Note: `CertificateServiceTest.java` exists but tests are currently commented out.

## Building

```bash
./build.sh           # Full build (client + server + shared)
```

Output: `distribution/target/*.zip` - Deploy to Mirth Connect extensions folder

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tlsmanager/systemCertificates` | Native Java store certs |
| GET | `/api/tlsmanager/trustedCertificates` | Additional trusted certs |
| PUT | `/api/tlsmanager/trustedCertificates` | Update trusted certs |
| GET | `/api/tlsmanager/localCertificates` | Local key pairs |
| PUT | `/api/tlsmanager/localCertificates` | Update local key pairs |
| GET | `/api/tlsmanager/remoteCertificates?url=` | Fetch certs from URL |
| GET | `/api/tlsmanager/backup` | Export backup JSON |
| POST | `/api/tlsmanager/restore` | Restore from backup |

## Recent Changes (Session Context)

### Features Added
- List/Grid view toggle for web UI
- Double-click to open certificate details
- Backup/restore functionality (web UI + API)
- Certificate detail panel in Java client picker dialogs

### Bug Fixes
- Certificate persistence across plugin uninstall (new storage category)
- mTLS certificate chain parsing (use generateCertificates plural)
- Dialog sizing and resize behavior in Java client

### Test Updates
- Added `data-testid` attributes for view-agnostic selectors
- Updated existing tests to use new selectors
- Created `backup-restore.spec.ts` with 15 tests

## Future Direction

The web UI is the strategic direction for the entire engine management interface. The Java Swing client will eventually be deprecated in favor of web-based administration.
