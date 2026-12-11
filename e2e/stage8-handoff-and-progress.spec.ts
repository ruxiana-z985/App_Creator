import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('Stage 8 E2E: App Inventor Handoff, Offline Fallback, Project Kits, S09 Progress & S10 Visibility', () => {
  test('full S01 -> S10 path: predictable PNG save, unreachable offline fallback, reachable launch confirm, S09 reload persistence, S10 visibility & zero PII', async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto('/#/lesson');

    // 1. S01 -> S02 -> S03 (P02) -> S04 -> S05 -> S06 -> S07
    await page.getByTestId('roster-card-Seat-03').click();
    await page.getByTestId('confirm-yes-btn').click();
    await page.getByTestId('skip-intro-btn').click();
    await page.getByTestId('project-card-P02').getByRole('button').click();
    await page.getByTestId('open-icon-studio-btn').click();
    await expect(page.getByTestId('stage-icon-studio')).toBeVisible();

    await page.getByTestId('preview-icon-btn').click();
    await expect(page.getByTestId('stage-icon-preview')).toBeVisible();
    await page.getByTestId('continue-handoff-btn').click();
    await expect(page.getByTestId('s07-handoff-section')).toBeVisible();

    // 2. S07: Verify UNVERIFIED D005 notice + one-click predictable filename download
    await expect(page.getByTestId('s07-handoff-section')).toContainText('UNVERIFIED');
    await expect(page.getByTestId('predictable-icon-filename')).toContainText(
      'Downloads/gursha-p02-icon-128.png'
    );

    const iconDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('save-icon-computer-btn').click();
    const iconDownload = await iconDownloadPromise;
    expect(iconDownload.suggestedFilename()).toBe('gursha-p02-icon-128.png');
    await expect(page.getByTestId('s07-icon-saved-status')).toBeVisible();

    // 3. Test unreachable pre-check -> emits app_inventor_launch_failed & shows offline fallback
    await page.route('https://code.appinventor.mit.edu/**', (route) => route.abort());
    await page.getByTestId('open-app-inventor-btn').click();
    await expect(page.getByTestId('s07-offline-fallback-panel')).toBeVisible();

    // Download offline HTML kit bundle from fallback and verify zero-CDN HTML
    const kitDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('s07-download-offline-kit-btn').click();
    const kitDownload = await kitDownloadPromise;
    expect(kitDownload.suggestedFilename()).toBe('gursha-p02-offline-kit.html');
    const kitPath = await kitDownload.path();
    if (kitPath) {
      const htmlText = await readFile(kitPath, 'utf8');
      expect(htmlText).toContain('P02_Pocket_Money');
      expect(htmlText).not.toMatch(/https?:\/\//i);
    }

    // 4. Test reachable connectivity probe + observable confirmation -> app_inventor_launch_succeeded
    await page.unroute('https://code.appinventor.mit.edu/**');
    await page.route('https://code.appinventor.mit.edu/**', (route) =>
      route.fulfill({ status: 200, body: '' })
    );
    await page.getByTestId('open-app-inventor-btn').click();
    await expect(page.getByTestId('s07-launch-confirm-panel')).toBeVisible();
    await page.getByTestId('confirm-launch-succeeded-btn').click();

    // 5. S08: Verify from-blank build kit + debug challenge hint + facilitator key
    await expect(page.getByTestId('s08-build-kit-section')).toBeVisible();
    await expect(page.getByTestId('s08-build-kit-section')).toContainText('P02_Pocket_Money');
    await expect(page.getByTestId('s08-build-kit-section')).toContainText('UNVERIFIED');
    await page.getByTestId('toggle-debug-hint-btn').click();
    await expect(page.getByTestId('debug-hint-text')).toBeVisible();
    await page.getByTestId('continue-progress-btn').click();

    // 6. S09: Tick progress items calmly & verify persistence across full page reload
    await expect(page.getByTestId('s09-progress-section')).toBeVisible();
    await expect(page.getByTestId('s09-progress-section')).not.toContainText(/leaderboard|score|rank|%/i);
    await page.getByTestId('s09-checkbox-picked_project').click();
    await page.getByTestId('s09-checkbox-icon_saved').click();
    await expect(page.getByTestId('s09-checkbox-picked_project')).toBeChecked();
    await expect(page.getByTestId('s09-checkbox-icon_saved')).toBeChecked();

    await page.reload();
    await expect(page.getByTestId('s09-progress-section')).toBeVisible();
    await expect(page.getByTestId('s09-checkbox-picked_project')).toBeChecked();
    await expect(page.getByTestId('s09-checkbox-icon_saved')).toBeChecked();

    // 7. S10: Verify student's self-checked progress is visible to facilitator
    await page.getByTestId('ready-facilitator-btn').click();
    const s10Progress = page.getByTestId('s10-student-self-progress');
    await expect(s10Progress).toBeVisible();
    await expect(s10Progress).toContainText('[DONE]');

    // 8. Verify event log in IndexedDB has launch_started, launch_failed, launch_succeeded, offline_kit_downloaded, lesson_progress_updated & ZERO PII
    const events = await page.evaluate(async () => {
      return await new Promise<Array<{ event_name: string }>>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('event', 'readonly');
          const allReq = tx.objectStore('event').getAll();
          allReq.onsuccess = () => {
            db.close();
            resolve((allReq.result as Array<{ event_name: string }>) ?? []);
          };
          allReq.onerror = () => reject(allReq.error);
        };
      });
    });

    const eventNames = events.map((e) => e.event_name);
    expect(eventNames).toContain('app_inventor_launch_started');
    expect(eventNames).toContain('app_inventor_launch_failed');
    expect(eventNames).toContain('app_inventor_launch_succeeded');
    expect(eventNames).toContain('offline_kit_downloaded');
    expect(eventNames).toContain('lesson_progress_updated');
    expect(JSON.stringify(events)).not.toContain('Sample-03');
    expect(JSON.stringify(events)).not.toContain('displayName');

    await page.close();
  });
});
