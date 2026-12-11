import { expect, test } from '@playwright/test';

async function advanceSeatToS10(
  page: import('@playwright/test').Page,
  seatLabel: string,
  projectId: 'P01' | 'P02' | 'P03' | 'P04',
  options?: { tickS09Milestones?: boolean }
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

  if (options?.tickS09Milestones) {
    await page.getByTestId('s09-checkbox-screen_designed').click();
    await page.getByTestId('s09-checkbox-button_click_tested').click();
  }

  await page.getByTestId('ready-facilitator-btn').click();
  await expect(page.getByTestId('s10-section')).toBeVisible();
}

test.describe('Stage 9 E2E: S10 PIN Gate, D003 Milestones, D004 Explanation, Coded Feedback & Privacy', () => {
  test('enforces S10 PIN gating, records local evidence + coded feedback without leaking free-text to events, and persists across reload', async ({
    context,
  }) => {
    const page = await context.newPage();
    await advanceSeatToS10(page, 'Seat-01', 'P01', { tickS09Milestones: true });

    // 1. Calming pause tip + design-opportunity framing visible; rubric locked behind PIN
    await expect(page.getByTestId('facilitator-pause-tip')).toContainText(
      'do not interpret every pause as confusion'
    );
    await expect(page.getByTestId('help-design-opportunity-note')).toContainText(
      'Help requests signal design opportunities'
    );
    await expect(page.getByTestId('s10-facilitator-rubric-panel')).not.toBeVisible();

    // 2. Wrong PIN rejected
    await page.getByTestId('s10-pin-input').fill('0000');
    await page.getByTestId('s10-unlock-btn').click();
    await expect(page.getByText('PIN Rejected')).toBeVisible();
    await expect(page.getByTestId('s10-facilitator-rubric-panel')).not.toBeVisible();

    // 3. Valid PIN (7429 from playwright.config.ts) unlocks 7 skills + project rubric
    await page.getByTestId('s10-pin-input').fill('7429');
    await page.getByTestId('s10-unlock-btn').click();
    await expect(page.getByTestId('s10-facilitator-rubric-panel')).toBeVisible();

    // 4. D004 Optional Student Explanation ("Write it" -> local only)
    await expect(page.getByTestId('s10-explanation-section')).toContainText(
      'Nothing is recorded by camera or microphone'
    );
    await page.getByTestId('explain-option-write_it').click();
    await page.getByTestId('written-explanation-input').fill('SECRET_WRITTEN_NOTE_DO_NOT_LEAK');
    await page.getByTestId('save-written-explanation-btn').click();
    await expect(page.getByTestId('explanation-status-text')).toContainText('write_it');

    // 5. Optional coded experience feedback
    await page.getByTestId('feedback-understood_what_to_do-3').click();
    await page.getByTestId('feedback-pace_worked-2').click();
    await page.getByTestId('submit-feedback-btn').click();
    await expect(page.getByTestId('feedback-status-text')).toContainText('submitted');

    // 6. Reload before completing S10 and verify local explanation & feedback state restored across reload
    await page.reload();
    await expect(page.getByTestId('s10-section')).toBeVisible();
    await expect(page.getByTestId('explanation-status-text')).toContainText('write_it');
    await expect(page.getByTestId('written-explanation-input')).toHaveValue(
      'SECRET_WRITTEN_NOTE_DO_NOT_LEAK'
    );
    await expect(page.getByTestId('feedback-status-text')).toContainText('submitted');

    // 7. Re-unlock S10 with valid PIN, record help request, assistance, skills, rubric & local facilitator note
    await page.getByTestId('s10-pin-input').fill('7429');
    await page.getByTestId('s10-unlock-btn').click();
    await expect(page.getByTestId('s10-facilitator-rubric-panel')).toBeVisible();

    await page.getByTestId('record-help-request-btn').click();
    await page.getByTestId('assistance-btn-prompted').click();
    await page.getByTestId('skill_4-seen_independently').click();
    await page.getByTestId('skill_5-seen_with_support').click();
    await page.getByTestId('rubric-level2').click();
    await page.getByTestId('facilitator-note-input').fill('SECRET_FACILITATOR_NOTE_DO_NOT_LEAK');

    await page.getByTestId('complete-lesson-btn').click();
    await expect(page.getByTestId('lesson-completed-section')).toBeVisible();
    await expect(page.getByTestId('lesson-completed-section')).toContainText('no mastery claim');
    await expect(page.getByTestId('lesson-completed-section')).toContainText(
      'Help requests signal design opportunities'
    );

    // 8. Reload completed session and inspect IndexedDB persistence & zero free-text leakage
    await page.reload();
    await expect(page.getByTestId('lesson-completed-section')).toBeVisible();

    const dbSnapshot = await page.evaluate(async () => {
      return await new Promise<{
        evidence: Array<Record<string, unknown>>;
        events: Array<{ event_name: string; source?: string; result?: string }>;
        pending: Array<{ payloadJson: string }>;
      }>((resolve, reject) => {
        const req = indexedDB.open('GurshaSessionDB');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(['learning_evidence', 'event', 'pending_sync'], 'readonly');
          const evReq = tx.objectStore('learning_evidence').getAll();
          const logReq = tx.objectStore('event').getAll();
          const pendReq = tx.objectStore('pending_sync').getAll();
          tx.oncomplete = () => {
            db.close();
            resolve({
              evidence: (evReq.result as Array<Record<string, unknown>>) ?? [],
              events:
                (logReq.result as Array<{ event_name: string; source?: string; result?: string }>) ?? [],
              pending: (pendReq.result as Array<{ payloadJson: string }>) ?? [],
            });
          };
          tx.onerror = () => reject(tx.error);
        };
      });
    });

    const record = dbSnapshot.evidence.find((r) => r.sessionId === 'SES-ADDIS-DEMO-SEAT-01');
    expect(record).toBeDefined();
    expect(record?.projectRubricLevel).toBe('level2');
    expect(record?.facilitatorNote).toBe('SECRET_FACILITATOR_NOTE_DO_NOT_LEAK');
    expect(record?.writtenExplanation).toBe('SECRET_WRITTEN_NOTE_DO_NOT_LEAK');
    expect(record?.helpRequestedCount).toBe(1);
    expect(record?.verifiedByFacilitator).toBe(true);

    // Check D003 source labels for milestones
    const selfReportComponentPlaced = dbSnapshot.events.find(
      (e) => e.event_name === 'component_placed' && e.source === 'self-report'
    );
    const facilitatorComponentPlaced = dbSnapshot.events.find(
      (e) => e.event_name === 'component_placed' && e.source === 'facilitator'
    );
    const facilitatorEventConfigured = dbSnapshot.events.find(
      (e) => e.event_name === 'event_configured' && e.source === 'facilitator'
    );
    expect(selfReportComponentPlaced).toBeDefined();
    expect(facilitatorComponentPlaced).toBeDefined();
    expect(facilitatorEventConfigured).toBeDefined();

    const eventNames = dbSnapshot.events.map((e) => e.event_name);
    expect(eventNames).toContain('help_requested');
    expect(eventNames).toContain('facilitator_assistance_recorded');
    expect(eventNames).toContain('student_explanation_recorded');
    expect(eventNames).toContain('experience_feedback_submitted');
    expect(eventNames).toContain('SESSION.FACILITATOR_VERIFIED');
    expect(eventNames).toContain('SESSION.COMPLETED');

    // Critical privacy guarantee: zero free-text notes or display names in analytics events or pending_sync
    const serializedEvents = JSON.stringify(dbSnapshot.events);
    const serializedPending = JSON.stringify(dbSnapshot.pending);
    expect(serializedEvents).not.toContain('SECRET_WRITTEN_NOTE_DO_NOT_LEAK');
    expect(serializedEvents).not.toContain('SECRET_FACILITATOR_NOTE_DO_NOT_LEAK');
    expect(serializedEvents).not.toContain('Abebe');
    expect(serializedPending).not.toContain('SECRET_WRITTEN_NOTE_DO_NOT_LEAK');
    expect(serializedPending).not.toContain('SECRET_FACILITATOR_NOTE_DO_NOT_LEAK');

    await page.close();
  });

  test('allows completing the lesson cleanly when student skips explanation, skips feedback, and skips PIN check', async ({
    context,
  }) => {
    const page = await context.newPage();
    await advanceSeatToS10(page, 'Seat-02', 'P04');

    await page.getByTestId('skip-explanation-btn').click();
    await expect(page.getByTestId('explanation-status-text')).toContainText('skipped');

    await page.getByTestId('skip-feedback-btn').click();
    await expect(page.getByTestId('feedback-status-text')).toContainText('skipped');

    await page.getByTestId('skip-all-complete-btn').click();
    await expect(page.getByTestId('lesson-completed-section')).toBeVisible();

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

    const names = events.map((e) => e.event_name);
    expect(names).toContain('student_explanation_skipped');
    expect(names).toContain('experience_feedback_skipped');
    expect(names).toContain('SESSION.COMPLETED');

    await page.close();
  });
});
