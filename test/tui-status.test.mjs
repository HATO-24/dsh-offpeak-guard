/**
 * dsh-tui 底栏字段：显示峰/谷、距切换和暂停/挂起计数。
 */
import assert from 'node:assert/strict';
import test from 'node:test';

const { installTuiStatus, tuiDuration } = await import('../lib/tui.js');

test('TUI 底栏字段显示峰谷状态与计数', async () => {
  const calls = [];
  let cleanup = null;
  const ctx = {
    inject(names, callback) {
      assert.deepEqual(names, ['tuiStatus']);
      callback({
        effect(fn) {
          cleanup = fn();
          return cleanup;
        },
        tuiStatus: {
          setField(key, text, options) {
            calls.push({ key, text, options });
            return () => {};
          },
        },
      });
    },
  };
  const guard = {
    async status() {
      return {
        desc: { phase: 'offpeak' },
        snapshot: {
          next: { at: Date.now() + 90 * 60 * 1000 },
          counts: { interrupted: 2, held: 1, plans: 0 },
        },
      };
    },
  };

  installTuiStatus(ctx, guard);
  await new Promise((resolve) => setTimeout(resolve, 20));

  assert.equal(calls.length, 1);
  assert.equal(calls[0].key, 'offpeak-guard');
  assert.match(calls[0].text, /^谷 · 距峰/);
  assert.equal(calls[0].options.tone, 'success');
  assert.equal(calls[0].options.slot, 'right-tail');
  assert.equal(calls[0].options.maxCells, 20);
  assert.match(calls[0].options.detail, /暂停 2/);
  assert.match(calls[0].options.detail, /挂起 1/);

  cleanup?.();
});

test('底栏时长使用紧凑格式', () => {
  assert.equal(tuiDuration(0), '0分');
  assert.equal(tuiDuration(30 * 60 * 1000), '30分');
  assert.equal(tuiDuration(90 * 60 * 1000), '1时30分');
  assert.equal(tuiDuration(3 * 24 * 60 * 60 * 1000), '3天');
});
