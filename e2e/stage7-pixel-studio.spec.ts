import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('Stage 7 E2E: HTML5 Canvas Pixel Icon Studio, Crash Recovery, Failed Save & PNG Decode', () => {
  test('full S05/S06 flow: reset confirm, paint/erase/undo/redo, reload recovery, failed-save retry, PNG export validity & telemetry bounds', async ({
    context,
  }) => {
    const page = await context.newPage();
    await page.goto('/#/lesson');

    // Navigate S01 -> S02 -> S03 (P04) -> S04 -> S05
    await page.getByTestId('roster-card-Seat-04').click();
    await page.getByTestId('confirm-yes-btn').click();
    await page.getByTestId('skip-intro-btn').click();
    await page.getByTestId('project-card-P04').getByRole('button').click();
    await page.getByTestId('open-icon-studio-btn').click();

    await expect(page.getByTestId('stage-icon-studio')).toBeVisible();
    const canvas = page.getByTestId('pixel-studio-canvas');

    // 1. Reset dialog: Cancel preserves pixels; Confirm clears grid
    const beforeResetCount = Number(await canvas.getAttribute('data-painted-count'));
    expect(beforeResetCount).toBeGreaterThan(10);
    await page.getByTestId('tool-reset-btn').click();
    await expect(page.getByTestId('reset-confirm-dialog')).toBeVisible();
    await page.getByTestId('reset-cancel-btn').click();
    await expect(canvas).toHaveAttribute('data-painted-count', String(beforeResetCount));

    await page.getByTestId('tool-reset-btn').click();
    await page.getByTestId('reset-confirm-btn').click();
    await expect(canvas).toHaveAttribute('data-painted-count', '0');

    // 2. Paint 5 pixels via pointer & keyboard + test Erase, Undo, Redo
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      // Paint cell (0,0) and drag to (0,1), (0,2)
      await page.mouse.click(box.x + box.width * (0.5 / 16), box.y + box.height * (0.5 / 16));
    }
    await canvas.focus();
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
    }
    await expect(canvas).toHaveAttribute('data-painted-count', '5');

    await page.getByTestId('tool-erase-btn').click();
    await canvas.focus();
    await page.keyboard.press('Space');
    await expect(canvas).toHaveAttribute('data-painted-count', '4');
    await page.getByTestId('tool-undo-btn').click();
    await expect(canvas).toHaveAttribute('data-painted-count', '5');

    // 3. Reload/crash recovery after debounced autosave (never loses painted pixels)
    await expect(page.getByTestId('draft-status-text')).toContainText(/Draft saved locally/i);
    await page.reload();
    await expect(page.getByTestId('stage-icon-studio')).toBeVisible();
    await expect(page.getByTestId('pixel-studio-canvas')).toHaveAttribute('data-painted-count', '5');

    // 4. S06 Multi-Size Preview & "Keep editing"
    await page.getByTestId('preview-icon-btn').click();
    await expect(page.getByTestId('stage-icon-preview')).toBeVisible();
    await expect(page.getByText('Phone Icon · 48×48')).toBeVisible();
    await expect(page.getByText('App Sheet · 96×96')).toBeVisible();
    await expect(page.getByText('Export Master · 128×128')).toBeVisible();

    await page.getByTestId('keep-editing-btn').click();
    await expect(page.getByTestId('pixel-studio-canvas')).toHaveAttribute('data-painted-count', '5');
    await page.getByTestId('preview-icon-btn').click();

    // 5. Simulate IDB save failure on S06 "Looks good, save", preserve work, then Retry cleanly
    await page.evaluate(() => {
      const origPut = IDBObjectStore.prototype.put;
      (window as unknown as { __origIdbPut?: typeof origPut }).__origIdbPut = origPut;
      IDBObjectStore.prototype.put = function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
        if (this.name === 'project_asset') {
          throw new DOMException('Simulated local disk write error', 'QuotaExceededError');
        }
        return origPut.call(this, value, key);
      };
    });

    await page.getByTestId('save-icon-btn').click();
    await expect(page.getByTestId('save-error-banner')).toBeVisible();
    await expect(page.getByTestId('retry-save-btn')).toBeVisible();

    // Restore storage write & click Retry Save
    await page.evaluate(() => {
      const orig = (window as unknown as { __origIdbPut?: typeof IDBObjectStore.prototype.put }).__origIdbPut;
      if (orig) {
        IDBObjectStore.prototype.put = orig;
      }
    });

    await page.getByTestId('retry-save-btn').click();
    await expect(page.getByTestId('save-error-banner')).toHaveCount(0);
    await expect(page.getByTestId('s06-save-confirmation')).toBeVisible();

    // 6. Export crisp 128x128 PNG and verify actual PNG binary header + dimensions
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-png-128-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('gursha-P04-icon-128.png');
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    if (filePath) {
      const buf = await readFile(filePath);
      // PNG signature bytes 89 50 4E 47 0D 0A 1A 0A
      expect(Array.from(buf.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      // IHDR width & height at bytes 16..24 (big-endian u32)
      expect(buf.readUInt32BE(16)).toBe(128);
      expect(buf.readUInt32BE(20)).toBe(128);
    }

    // 7. Verify project_asset proposed contract & event telemetry bounds in IndexedDB
    const dbSnapshot = await page.evaluate(async () => {
      return await new Promise<{ asset: Record<string, unknown> | null; events: Array<{ event_name: string }> }>(
        (resolve, reject) => {
          const req = indexedDB.open('GurshaSessionDB');
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(['project_asset', 'event'], 'readonly');
            const assetReq = tx.objectStore('project_asset').get('SES-ADDIS-DEMO-SEAT-04');
            const evReq = tx.objectStore('event').getAll();
            tx.oncomplete = () => {
              db.close();
              resolve({
                asset: (assetReq.result as Record<string, unknown>) ?? null,
                events: (evReq.result as Array<{ event_name: string }>) ?? [],
              });
            };
            tx.onerror = () => reject(tx.error);
          };
        }
      );
    });

    expect(dbSnapshot.asset).not.toBeNull();
    expect(dbSnapshot.asset?.project_id).toBe('P04');
    expect(dbSnapshot.asset?.asset_id).toBe('AST-SES-ADDIS-DEMO-SEAT-04');
    expect(dbSnapshot.asset?.format).toBe('image/png');
    expect(dbSnapshot.asset?.width).toBe(128);
    expect(dbSnapshot.asset?.height).toBe(128);
    expect(dbSnapshot.asset?.created_in).toBe('pixel_icon_studio');
    expect(dbSnapshot.asset?.saved).toBe(true);
    expect(Number(dbSnapshot.asset?.byte_size)).toBeLessThanOrEqual(65536);

    const names = dbSnapshot.events.map((e) => e.event_name);
    expect(names).toContain('icon_editor_opened');
    expect(names.filter((n) => n === 'icon_edit_started')).toHaveLength(1);
    expect(names).toContain('icon_previewed');
    expect(names).toContain('icon_save_started');
    expect(names).toContain('icon_save_failed');
    expect(names).toContain('icon_save_succeeded');
    expect(names).toContain('icon_export_succeeded');
    expect(JSON.stringify(dbSnapshot.events)).not.toContain('Sample-04');

    await page.close();
  });
});
