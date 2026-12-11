import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

async function runQuickSeatToS09(
  page: import('@playwright/test').Page,
  seatLabel: string,
  projectId: 'P01' | 'P02' | 'P03' | 'P04'
) {
  await page.goto('/#/lesson');
  await page.getByTestId(`roster-card-${seatLabel}`).click();
  await page.getByTestId('confirm-yes-btn').click();
  await page.getByTestId('skip-intro-btn').click();
  await page.getByTestId(`project-card-${projectId}`).getByRole('button').click();
  await page.getByTestId('open-icon-studio-btn').click();
  await page.getByTestId('preview-icon-btn').click();
  await page.getByTestId('continue-handoff-btn').click();
  await page.route('https://code.appinventor.mit.edu/**', (route) => route.abort());
  await page.getByTestId('open-app-inventor-btn').click();
  await page.getByTestId('s07-continue-offline-btn').click();
  await page.getByTestId('continue-progress-btn').click();
  await page.getByTestId('s09-checkbox-screen_designed').click();
  await page.getByTestId('ready-facilitator-btn').click();
  await page.getByTestId('skip-explanation-btn').click();
  await page.getByTestId('skip-feedback-btn').click();
  await page.getByTestId('skip-all-complete-btn').click();
  await expect(page.getByTestId('lesson-completed-section')).toBeVisible();
  await page.getByRole('button', { name: 'Start Next Student (S01)' }).click();
}

test.describe('Stage 10 E2E: Offline Sync Reconnect, Idempotent Server Ingest, 4 Aggregate Dashboards & Privacy Controls', () => {
  test('pulling network cable mid-session loses nothing; reconnecting syncs idempotently once', async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto('/#/lesson');

    // Start Seat-01 online, then pull the network cable mid-session at S05
    await page.getByTestId('roster-card-Seat-01').click();
    await page.getByTestId('confirm-yes-btn').click();
    await page.getByTestId('skip-intro-btn').click();
    await page.getByTestId('project-card-P01').getByRole('button').click();
    await page.getByTestId('open-icon-studio-btn').click();
    await expect(page.getByTestId('stage-icon-studio')).toBeVisible();

    // Simulate pulling network cable
    await context.setOffline(true);
    await page.getByTestId('preview-icon-btn').click();
    await page.getByTestId('continue-handoff-btn').click();
    await page.getByTestId('open-app-inventor-btn').click();
    await page.getByTestId('s07-continue-offline-btn').click();
    await page.getByTestId('continue-progress-btn').click();
    await page.getByTestId('s09-checkbox-screen_designed').click();
    await expect(page.getByTestId('s09-checkbox-screen_designed')).toBeChecked();

    // Confirm offline events are queued safely in pending_sync while network cable is pulled
    const offlineCounts = await page.evaluate(async () => {
      return await new Promise<{ pending: number; synced: number }>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('pending_sync', 'readonly');
          const allReq = tx.objectStore('pending_sync').getAll();
          allReq.onsuccess = () => {
            const rows = (allReq.result as Array<{ status: string }>) ?? [];
            db.close();
            resolve({
              pending: rows.filter((r) => r.status === 'pending' || r.status === 'failed').length,
              synced: rows.filter((r) => r.status === 'synced').length,
            });
          };
        };
      });
    });
    expect(offlineCounts.pending).toBeGreaterThan(0);
    expect(offlineCounts.synced).toBe(0);

    // Reconnect network cable -> automatic online listener syncs queued events idempotently
    await context.setOffline(false);
    await page.goto('/#/facilitator');
    await page.getByTestId('facilitator-pin-input').fill('7429');
    await page.getByTestId('facilitator-unlock-btn').click();
    await expect(page.getByTestId('facilitator-dashboard')).toBeVisible();

    await expect(page.getByTestId('sync-count-pending').locator('p').nth(1)).toHaveText('0');
    const syncedAfterReconnect = Number(
      await page.getByTestId('sync-count-synced').locator('p').nth(1).textContent()
    );
    expect(syncedAfterReconnect).toBeGreaterThanOrEqual(offlineCounts.pending);

    // Re-running manual sync finds empty pending queue (syncs exactly once)
    await page.getByTestId('sync-now-btn').click();
    await expect(page.getByTestId('sync-status-notice')).toContainText('empty');

    // Verify idempotency directly against live Express POST /api/events/ingest
    const sampleId = '55555555-5555-4555-8555-555555555555';
    const ingestPayload = {
      events: [
        {
          event_id: sampleId,
          event_name: 'SESSION.STARTED',
          session_id: 'SES-E2E-IDEMPOTENT-01',
          learner_id: 'LRN-E2E-IDEMPOTENT-01',
          cohort_id: 'E2E',
          project_id: 'P01',
          stage: 'S01',
          timestamp: '2026-12-11T10:00:00.000Z',
          app_version: '0.10.0-stage10',
          source: 'system',
          result: 'ok',
          device_type: 'desktop',
        },
      ],
    };

    const res1 = await page.request.post('/api/events/ingest', { data: ingestPayload });
    expect(res1.ok()).toBe(true);
    const body1 = (await res1.json()) as { acceptedCount: number; duplicateCount: number };
    expect(body1.acceptedCount).toBe(1);
    expect(body1.duplicateCount).toBe(0);

    const res2 = await page.request.post('/api/events/ingest', { data: ingestPayload });
    expect(res2.ok()).toBe(true);
    const body2 = (await res2.json()) as { acceptedCount: number; duplicateCount: number };
    expect(body2.acceptedCount).toBe(0);
    expect(body2.duplicateCount).toBe(1);

    // Verify strict schema rejects personal fields on /api/events/ingest
    const badRes = await page.request.post('/api/events/ingest', {
      data: {
        events: [{ ...ingestPayload.events[0], displayName: 'Blocked Student Name' }],
      },
    });
    expect(badRes.status()).toBe(400);

    await page.close();
  });

  test('renders 4 aggregate dashboards with small-n suppression, access log, learner export, and cascade delete', async ({
    context,
  }) => {
    const page = await context.newPage();

    // Complete 2 seats (Seat-02 and Seat-03) so n=2 can test suppression at minN=5 and visibility at minN=2
    await runQuickSeatToS09(page, 'Seat-02', 'P02');
    await runQuickSeatToS09(page, 'Seat-03', 'P03');

    await page.goto('/#/facilitator');
    await page.getByTestId('facilitator-pin-input').fill('7429');
    await page.getByTestId('facilitator-unlock-btn').click();
    await expect(page.getByTestId('facilitator-dashboard')).toBeVisible();

    // Calming banner always visible
    await expect(page.getByTestId('dashboard-design-banner')).toContainText(
      'Help requests and long times may show the design needs improving, not that a child is failing.'
    );

    // At default minN=5 with only 2 sessions -> small-n suppression active
    await expect(page.getByTestId('small-n-suppression-notice')).toBeVisible();
    await expect(page.getByTestId('dashboards-populated-panel')).not.toBeVisible();

    // Lower configurable Min Group (n) to 2 -> all 4 dashboards populate with aggregate metrics only
    await page.getByTestId('filter-min-n').fill('2');
    await expect(page.getByTestId('dashboards-populated-panel')).toBeVisible();
    await expect(page.getByTestId('dashboard-view-funnel')).toBeVisible();

    await page.getByTestId('dashboard-tab-usability').click();
    await expect(page.getByTestId('dashboard-view-usability')).toBeVisible();

    await page.getByTestId('dashboard-tab-learning').click();
    await expect(page.getByTestId('dashboard-view-learning')).toBeVisible();

    await page.getByTestId('dashboard-tab-student_voice').click();
    await expect(page.getByTestId('dashboard-view-student_voice')).toBeVisible();

    // Facilitator access log shows dashboard tab views
    await expect(page.getByTestId('access-log-table')).toContainText('unlock_facilitator_dashboard');
    await expect(page.getByTestId('access-log-table')).toContainText('view_student_voice');

    // Export Learner Data (JSON) excludes displayName
    await page.getByTestId('privacy-learner-select').selectOption('LRN-ADDIS-DEMO-SEAT-02');
    const dlPromise = page.waitForEvent('download');
    await page.getByTestId('export-learner-btn').click();
    const dl = await dlPromise;
    expect(dl.suggestedFilename()).toBe('lrn-addis-demo-seat-02-data-export.json');
    const path = await dl.path();
    if (path) {
      const txt = await readFile(path, 'utf8');
      expect(txt).toContain('LRN-ADDIS-DEMO-SEAT-02');
      expect(txt).not.toContain('Tigist Sample-02');
    }

    // Delete Learner (Cascade) removes Seat-02 from both GurshaSessionDB and GurshaIdentityVault, keeping Seat-03
    await page.getByTestId('delete-learner-btn').click();
    await page.getByTestId('confirm-delete-learner-yes').click();
    await expect(page.getByTestId('privacy-action-notice')).toContainText(
      'Cascade deletion complete for LRN-ADDIS-DEMO-SEAT-02'
    );

    const remainingCheck = await page.evaluate(async () => {
      const sessionCount = await new Promise<number>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('learner', 'readonly');
          const getAll = tx.objectStore('learner').getAll();
          getAll.onsuccess = () => {
            const rows = (getAll.result as Array<{ learnerId: string }>) ?? [];
            db.close();
            resolve(rows.filter((r) => r.learnerId === 'LRN-ADDIS-DEMO-SEAT-02').length);
          };
        };
      });
      const vaultCount = await new Promise<number>((resolve, reject) => {
        const req = indexedDB.open('GurshaIdentityVault');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('identityMappings', 'readonly');
          const getAll = tx.objectStore('identityMappings').getAll();
          getAll.onsuccess = () => {
            const rows = (getAll.result as Array<{ learnerId: string }>) ?? [];
            db.close();
            resolve(rows.filter((r) => r.learnerId === 'LRN-ADDIS-DEMO-SEAT-02').length);
          };
        };
      });
      return { sessionCount, vaultCount };
    });

    expect(remainingCheck.sessionCount).toBe(0);
    expect(remainingCheck.vaultCount).toBe(0);

    // Run retention sweeper cleanly
    await page.getByTestId('run-retention-sweeper-btn').click();
    await expect(page.getByTestId('sweep-status-notice')).toContainText('NEEDS ORGANISATIONAL APPROVAL');

    await page.close();
  });
});
