import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorkspace, panelsOf, rootOf, type Workspace } from '../src/index.ts';
import { must } from './helpers.ts';

/** main: [files, editor] beside search, both above console; empty: no panels. */
function sample(): Workspace {
  let ws = createWorkspace();
  ws = must(ws, { type: 'add-root', root: 'main' });
  ws = must(ws, { type: 'add-root', root: 'empty' });
  ws = must(ws, { type: 'add-panel', panel: { id: 'files', title: 'Files' }, to: { kind: 'root', root: 'main', ids: { group: 'g1' } } });
  ws = must(ws, { type: 'add-panel', panel: { id: 'editor', title: 'Editor' }, to: { kind: 'tabs', group: 'g1' } });
  ws = must(ws, { type: 'add-panel', panel: { id: 'console', title: 'Console' }, to: { kind: 'edge', group: 'g1', side: 'bottom', ids: { group: 'g2', split: 's1' } } });
  ws = must(ws, { type: 'add-panel', panel: { id: 'search', title: 'Search' }, to: { kind: 'edge', group: 'g1', side: 'right', ids: { group: 'g3', split: 's2' } } });
  return ws;
}

test('panelsOf lists a root in reading order: groups as they are laid out, tabs in tab order', () => {
  const ws = sample();
  // g1 and g3 are side by side in a row, and that row sits above g2
  assert.deepEqual(panelsOf(ws, 'main'), ['files', 'editor', 'search', 'console']);
  const reordered = must(ws, { type: 'move-panel', panel: 'editor', to: { kind: 'tabs', group: 'g1', index: 0 } });
  assert.deepEqual(panelsOf(reordered, 'main'), ['editor', 'files', 'search', 'console']);
});

test('panelsOf gives [] for an empty root and undefined for a root the workspace does not have', () => {
  const ws = sample();
  assert.deepEqual(panelsOf(ws, 'empty'), []);
  assert.equal(panelsOf(ws, 'mian'), undefined);
  assert.equal(panelsOf(ws, '__proto__'), undefined);
  assert.equal(panelsOf(ws, 'constructor'), undefined);
});

test('panelsOf follows a panel that moves to another root, and a root that loses its last panel reads as empty', () => {
  let ws = sample();
  ws = must(ws, { type: 'detach', panel: 'console', root: 'r2', ids: { group: 'g9' } });
  assert.deepEqual(panelsOf(ws, 'r2'), ['console']);
  assert.deepEqual(panelsOf(ws, 'main'), ['files', 'editor', 'search']);
  ws = must(ws, { type: 'move-panel', panel: 'console', to: { kind: 'tabs', group: 'g1' } });
  assert.deepEqual(panelsOf(ws, 'r2'), []);
});

test('rootOf names the root that holds a panel, and undefined for a panel the workspace does not have', () => {
  let ws = sample();
  assert.equal(rootOf(ws, 'search'), 'main');
  ws = must(ws, { type: 'detach', panel: 'search', root: 'r2', ids: { group: 'g9' } });
  assert.equal(rootOf(ws, 'search'), 'r2');
  assert.equal(rootOf(ws, 'files'), 'main');
  assert.equal(rootOf(ws, 'nope'), undefined);
  assert.equal(rootOf(ws, '__proto__'), undefined);
});

test('the reads do not change the workspace', () => {
  const ws = sample();
  const before = JSON.stringify(ws);
  panelsOf(ws, 'main');
  rootOf(ws, 'files');
  assert.equal(JSON.stringify(ws), before);
});

test('every registered panel is read from exactly one root, for a workspace built from many operations', () => {
  let ws = sample();
  ws = must(ws, { type: 'detach', panel: 'editor', root: 'r2', ids: { group: 'g9' } });
  const read = Object.keys(ws.roots).flatMap((root) => panelsOf(ws, root) ?? []);
  assert.deepEqual([...read].sort(), Object.keys(ws.panels).sort());
  for (const id of Object.keys(ws.panels)) assert.ok(panelsOf(ws, rootOf(ws, id)!)!.includes(id));
});
