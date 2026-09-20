import { test, expect, Page } from '@playwright/test';

/**
 * Backup & Restore – E2E tests.
 * Tests the backup export and restore functionality for certificates.
 * All API calls are mocked.
 */

const APP_BASE = '/tls-manager';
const LOGIN_ENDPOINT = '**/api/users/_login';
const SYSTEM_CERTIFICATES_ENDPOINT = '**/api/tlsmanager/systemCertificates';
const TRUSTED_CERTIFICATES_ENDPOINT = '**/api/tlsmanager/trustedCertificates';
const LOCAL_CERTIFICATES_ENDPOINT = '**/api/tlsmanager/localCertificates';
const BACKUP_ENDPOINT = '**/api/tlsmanager/backup';
const RESTORE_ENDPOINT = '**/api/tlsmanager/restore';

function buildSuccessLoginXml(): string {
  return '<response><status>SUCCESS</status><message>Login successful</message></response>';
}

function getLoginSubmitButton(page: Page) {
  return page.locator('form').locator('button[type="submit"]');
}

const SAMPLE_BACKUP_DATA = {
  version: 1,
  exportedAt: '2025-01-15T10:30:00Z',
  trustedCertificates: [
    { alias: 'trusted-cert-1', certificate: '-----BEGIN CERTIFICATE-----\nMIIB...\n-----END CERTIFICATE-----' },
    { alias: 'trusted-cert-2', certificate: '-----BEGIN CERTIFICATE-----\nMIIC...\n-----END CERTIFICATE-----' },
  ],
  localCertificates: [
    { alias: 'local-cert-1', certificate: '-----BEGIN CERTIFICATE-----\nMIID...\n-----END CERTIFICATE-----', key: '-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----' },
  ],
};

test.describe('Backup & Restore', () => {
  test.beforeEach(async ({ page }) => {
    // Mock login
    await page.route(LOGIN_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/xml',
        body: buildSuccessLoginXml(),
      });
    });

    // Mock certificate endpoints with empty data
    await page.route(TRUSTED_CERTIFICATES_ENDPOINT, async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ list: { trustedCertificate: [] } }),
        });
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      }
    });

    await page.route(LOCAL_CERTIFICATES_ENDPOINT, async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ list: { localCertificate: [] } }),
        });
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      }
    });

    await page.route(SYSTEM_CERTIFICATES_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ list: { trustedCertificate: [] } }),
      });
    });

    // Login
    await page.goto(`${APP_BASE}/login`);
    await expect(page.getByLabel('Username')).toBeVisible();
    await page.getByLabel('Username').fill('admin');
    await page.getByLabel('Password').fill('admin');
    await getLoginSubmitButton(page).click();
    await expect(page).toHaveURL(/\/tls-manager\/tls(\?|$)/);
  });

  test.afterEach(async ({ page }) => {
    await page.evaluate(() => {
      try {
        localStorage.clear();
      } catch {
        /* ignore */
      }
    });
    await page.unroute('**/api/**').catch(() => {});
  });

  test('should NOT show Backup / Restore button on native tab (read-only system store)', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=native`);
    await expect(page.getByText('Native Java Certificate Store').first()).toBeVisible();
    // Native tab is read-only and not backed up - no backup button
    await expect(page.getByRole('button', { name: /backup.*restore/i })).toHaveCount(0);
  });

  test('should show Backup / Restore button on trusted tab', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await expect(page.getByText('Additional Trusted Certificates').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /backup.*restore/i })).toBeVisible();
  });

  test('should show Backup / Restore button on private tab', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=private`);
    await expect(page.getByText('Local Key Pairs').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /backup.*restore/i })).toBeVisible();
  });

  test('should open Backup & Restore dialog when button is clicked', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Backup & Restore')).toBeVisible();
  });

  test('should show Export Backup and Restore sections in dialog', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Export Backup')).toBeVisible();
    await expect(dialog.getByText('Restore from Backup')).toBeVisible();
    await expect(dialog.getByRole('button', { name: /export backup/i })).toBeVisible();
    await expect(dialog.getByRole('button', { name: /select backup file/i })).toBeVisible();
  });

  test('should show warning about replacing certificates on restore', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText(/replace all existing/i)).toBeVisible();
  });

  test('should close dialog when Close button is clicked', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).not.toBeVisible();
  });

  test('should call backup API and trigger download on Export Backup click', async ({ page }) => {
    // Mock backup endpoint
    await page.route(BACKUP_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(SAMPLE_BACKUP_DATA),
      });
    });

    // Set up download listener
    const downloadPromise = page.waitForEvent('download');

    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /export backup/i }).click();

    // Verify download was triggered
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^tls-backup-.*\.json$/);
  });

  test('should show error when backup API fails', async ({ page }) => {
    // Mock backup endpoint to fail
    await page.route(BACKUP_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Server error' }),
      });
    });

    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /export backup/i }).click();

    // Should show error message
    await expect(dialog.getByRole('alert')).toBeVisible();
  });

  test('should call restore API when valid backup file is selected', async ({ page }) => {
    // Track restore API call
    let restorePayload: unknown = null;
    let resolveRestore: () => void;
    const restoreDone = new Promise<void>((r) => {
      resolveRestore = r;
    });

    await page.route(RESTORE_ENDPOINT, async (route) => {
      restorePayload = route.request().postDataJSON();
      resolveRestore();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    });

    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');

    // Create a valid backup file and upload it
    const fileChooserPromise = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: /select backup file/i }).click();
    const fileChooser = await fileChooserPromise;

    // Create backup file content
    const backupContent = JSON.stringify(SAMPLE_BACKUP_DATA);
    await fileChooser.setFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(backupContent),
    });

    // Wait for restore to complete
    await restoreDone;

    // Verify restore API was called with correct data
    expect(restorePayload).not.toBeNull();
    const payload = restorePayload as typeof SAMPLE_BACKUP_DATA;
    expect(payload.version).toBe(1);
    expect(payload.trustedCertificates).toHaveLength(2);
    expect(payload.localCertificates).toHaveLength(1);
  });

  test('should show error for invalid JSON file on restore', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');

    // Upload invalid JSON file
    const fileChooserPromise = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: /select backup file/i }).click();
    const fileChooser = await fileChooserPromise;

    await fileChooser.setFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('not valid json {{{'),
    });

    // Should show error
    await expect(dialog.getByRole('alert')).toBeVisible();
    await expect(dialog.getByText(/invalid json/i)).toBeVisible();
  });

  test('should show error for backup file with missing required fields', async ({ page }) => {
    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');

    // Upload JSON file missing required fields
    const fileChooserPromise = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: /select backup file/i }).click();
    const fileChooser = await fileChooserPromise;

    // Missing version and exportedAt
    await fileChooser.setFiles({
      name: 'incomplete.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ trustedCertificates: [] })),
    });

    // Should show error about invalid format
    await expect(dialog.getByRole('alert')).toBeVisible();
    await expect(dialog.getByText(/invalid backup file format/i)).toBeVisible();
  });

  test('should close dialog after successful restore', async ({ page }) => {
    // Mock restore endpoint
    await page.route(RESTORE_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    });

    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');

    // Upload valid backup file
    const fileChooserPromise = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: /select backup file/i }).click();
    const fileChooser = await fileChooserPromise;

    await fileChooser.setFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(SAMPLE_BACKUP_DATA)),
    });

    // Dialog should close after successful restore
    await expect(dialog).not.toBeVisible({ timeout: 10000 });
  });

  test('should show error when restore API fails', async ({ page }) => {
    // Mock restore endpoint to fail
    await page.route(RESTORE_ENDPOINT, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Restore failed' }),
      });
    });

    await page.goto(`${APP_BASE}/tls?tab=trusted`);
    await page.getByRole('button', { name: /backup.*restore/i }).click();

    const dialog = page.getByRole('dialog');

    // Upload valid backup file
    const fileChooserPromise = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: /select backup file/i }).click();
    const fileChooser = await fileChooserPromise;

    await fileChooser.setFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(SAMPLE_BACKUP_DATA)),
    });

    // Should show error in dialog
    await expect(dialog.getByRole('alert')).toBeVisible({ timeout: 10000 });
  });
});
