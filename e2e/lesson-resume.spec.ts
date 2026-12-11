import { expect, test } from '@playwright/test';

test.describe('Gursha Stage 5 Offline Persistence, Privacy Boundary & Facilitator Gate', () => {
  test('S01 identity recovery, S05 resume across page close/reopen, zero PII in events, and PIN gate', async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto('/#/lesson');

    // 1. Verify clearly-labelled fake demo roster notice on S01
    await expect(page.getByText(/ILLUSTRATIVE DEMO ROSTER/i)).toBeVisible();

    // 2. Test "No, that's not me" recovery without creating an active session
    await page.getByTestId('roster-card-Seat-01').click();
    await expect(page.getByTestId('identity-confirm-panel')).toBeVisible();
    await page.getByTestId('confirm-no-btn').click();
    await expect(page.getByTestId('identity-confirm-panel')).toHaveCount(0);
    await expect(page.getByTestId('active-learner-id')).toHaveCount(0);

    // 3. Confirm identity for Seat-02
    await page.getByTestId('roster-card-Seat-02').click();
    await page.getByTestId('confirm-yes-btn').click();
    await expect(page.getByTestId('active-learner-id')).toContainText('LRN-ADDIS-DEMO-SEAT-02');

    // 4. Advance mission -> project selection (P02) -> Pixel Icon Studio (S05)
    await page.getByTestId('skip-intro-btn').click();
    await page.getByTestId('project-card-P02').getByRole('button').click();
    await page.getByTestId('open-icon-studio-btn').click();
    await expect(page.getByTestId('stage-icon-studio')).toBeVisible();

    // Paint Row 1 Column 1 explicitly on the 16x16 HTML5 canvas (starts empty on P02)
    const canvas = page.getByTestId('pixel-studio-canvas');
    await expect(canvas).toBeVisible();
    const initialCount = Number(await canvas.getAttribute('data-painted-count'));
    await canvas.focus();
    await page.keyboard.press('Space');
    await expect(canvas).toHaveAttribute('data-cursor-value', /^#[0-9A-F]{6}$/);
    await expect(canvas).toHaveAttribute('data-painted-count', String(initialCount + 1));
    await expect(page.getByTestId('draft-status-text')).toContainText(/Draft saved locally/i);

    // 5. Simulate closing the tab/browser session and reopening /#/lesson in a fresh page
    await page.close();

    const reopenedPage = await context.newPage();
    await reopenedPage.goto('/#/lesson');

    // Verify immediate restoration back to S05 Icon Studio with P02 and painted pixel intact
    await expect(reopenedPage.getByTestId('resume-banner')).toBeVisible();
    await expect(reopenedPage.getByTestId('stage-icon-studio')).toBeVisible();
    await expect(reopenedPage.getByTestId('stage-icon-studio')).toContainText('P02');
    await expect(reopenedPage.getByTestId('pixel-studio-canvas')).toHaveAttribute(
      'data-cursor-value',
      /^#[0-9A-F]{6}$/
    );
    await expect(reopenedPage.getByTestId('pixel-studio-canvas')).toHaveAttribute(
      'data-painted-count',
      String(initialCount + 1)
    );

    // 6. Inspect GurshaSessionDB event table directly to confirm zero fake/real names appear
    const storedEvents = await reopenedPage.evaluate(async () => {
      return await new Promise<unknown[]>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('event', 'readonly');
          const store = tx.objectStore('event');
          const allReq = store.getAll();
          allReq.onsuccess = () => {
            db.close();
            resolve(allReq.result as unknown[]);
          };
          allReq.onerror = () => reject(allReq.error);
        };
      });
    });

    expect(storedEvents.length).toBeGreaterThanOrEqual(4);
    const serialized = JSON.stringify(storedEvents);
    expect(serialized).toContain('SESSION.RESUMED');
    expect(serialized).not.toContain('Abebe');
    expect(serialized).not.toContain('Tigist');
    expect(serialized).not.toContain('Sample-01');
    expect(serialized).not.toContain('Sample-02');
    expect(serialized).not.toContain('displayName');

    // 7. Verify PIN-gated Facilitator Mode (#/facilitator)
    await reopenedPage.goto('/#/facilitator');
    await reopenedPage.getByTestId('facilitator-pin-input').fill('0000');
    await reopenedPage.getByTestId('facilitator-unlock-btn').click();
    await expect(reopenedPage.getByText(/Incorrect PIN/i)).toBeVisible();

    await reopenedPage.getByTestId('facilitator-pin-input').fill('7429');
    await reopenedPage.getByTestId('facilitator-unlock-btn').click();
    await expect(reopenedPage.getByTestId('facilitator-dashboard')).toBeVisible();
    await expect(reopenedPage.getByText(/Small-n privacy suppression active/i)).toBeVisible();

    // Reset session cleanly
    await reopenedPage.getByTestId('reset-session-SES-ADDIS-DEMO-SEAT-02').click();
    await expect(reopenedPage.getByTestId('reset-session-SES-ADDIS-DEMO-SEAT-02')).toHaveCount(0);
    await reopenedPage.close();
  });
});
