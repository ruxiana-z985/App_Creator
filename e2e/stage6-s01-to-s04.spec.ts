import { expect, test } from '@playwright/test';

test.describe('Stage 6 E2E: S01 -> S04, Change of Mind, Offline & Resume', () => {
  test('walks S01 -> S02 -> S03 -> S04 including change-of-mind, crash resume at S04, offline continuity, and event verification', async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto('/#/lesson');

    // S01: Confirm Seat-03
    await page.getByTestId('roster-card-Seat-03').click();
    await page.getByTestId('confirm-yes-btn').click();
    await expect(page.getByTestId('stage-mission-intro')).toBeVisible();

    // S02: Test Pause, Caption toggle, Replay, Next Beat, then Skip Intro
    await page.getByTestId('pause-intro-btn').click();
    await expect(page.getByTestId('pause-intro-btn')).toHaveText(/Resume/);
    await page.getByTestId('caption-toggle-btn').click();
    await expect(page.getByTestId('beat-visual-1')).toHaveCount(0);
    await page.getByTestId('next-beat-btn').click();
    await expect(page.getByTestId('beat-indicator')).toContainText('Beat 2 / 3');
    await page.getByTestId('replay-intro-btn').click();
    await expect(page.getByTestId('beat-indicator')).toContainText('Beat 1 / 3');

    // Simulate going fully offline before skipping into S03 -> S04 -> S05
    await context.setOffline(true);

    await page.getByTestId('skip-intro-btn').click();
    await expect(page.getByTestId('stage-project-selection')).toBeVisible();

    // S03: Verify zero default pre-selection across all 4 frozen projects
    const selectButtons = page.getByRole('button', { name: /Select This App/i });
    await expect(selectButtons).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(selectButtons.nth(i)).toHaveAttribute('aria-pressed', 'false');
    }

    // Pick P01 -> S04 Confirmation -> "Change my choice" -> pick P04
    await page.getByTestId('project-card-P01').getByRole('button').click();
    await expect(page.getByTestId('stage-project-confirmation')).toBeVisible();
    await expect(page.getByTestId('open-icon-studio-btn')).toHaveText(/Yes, this one/i);
    await expect(page.getByTestId('change-choice-btn')).toHaveText(/Change my choice/i);

    await page.getByTestId('change-choice-btn').click();
    await expect(page.getByTestId('stage-project-selection')).toBeVisible();

    await page.getByTestId('project-card-P04').getByRole('button').click();
    await expect(page.getByTestId('stage-project-confirmation')).toBeVisible();
    await expect(page.getByTestId('stage-project-confirmation')).toContainText('Fare & Shopping Total');

    // Bring network context back only to reopen page cleanly in Playwright (browser cache / DB preserved)
    await context.setOffline(false);
    await page.close();

    // Resume mid-S04 after closing and reopening
    const resumedPage = await context.newPage();
    await resumedPage.goto('/#/lesson');
    await expect(resumedPage.getByTestId('stage-project-confirmation')).toBeVisible();
    await expect(resumedPage.getByTestId('stage-project-confirmation')).toContainText('Fare & Shopping Total');

    // Confirm "Yes, this one" -> S05 carries P04 colour accent & motif banner forward
    await resumedPage.getByTestId('open-icon-studio-btn').click();
    await expect(resumedPage.getByTestId('stage-icon-studio')).toBeVisible();
    await expect(resumedPage.getByTestId('project-identity-banner')).toHaveAttribute('data-project-id', 'P04');
    await expect(resumedPage.getByTestId('project-identity-banner')).toContainText('Fare & Shopping Total');

    // Inspect GurshaSessionDB event table for Stage 6 events and zero PII
    const events = await resumedPage.evaluate(async () => {
      return await new Promise<Array<{ event_name: string }>>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('event', 'readonly');
          const allReq = tx.objectStore('event').getAll();
          allReq.onsuccess = () => {
            db.close();
            resolve(allReq.result as Array<{ event_name: string }>);
          };
          allReq.onerror = () => reject(allReq.error);
        };
      });
    });

    const names = events.map((e) => e.event_name);
    expect(names).toContain('mission_started');
    expect(names).toContain('mission_skipped');
    expect(names).toContain('project_card_viewed');
    expect(names).toContain('project_selected');
    expect(names).toContain('project_selection_changed');
    expect(JSON.stringify(events)).not.toContain('Dawit');
    expect(JSON.stringify(events)).not.toContain('Sample-03');
    await resumedPage.close();
  });
});
