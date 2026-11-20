// read-layout.ts
import { apply, createWorkspace, panelsOf, rootOf, type Workspace } from '@iyulab/dock-core';

/** A workspace with two windows: the panels of the second one were torn off the first. */
let ws: Workspace = createWorkspace();
const step = (op: Parameters<typeof apply>[1]): void => {
  ws = apply(ws, op);
};
step({ type: 'add-root', root: 'main' });
step({ type: 'add-panel', panel: { id: 'files', title: 'Files' }, to: { kind: 'root', root: 'main', ids: { group: 'g1' } } });
step({ type: 'add-panel', panel: { id: 'editor', title: 'Editor' }, to: { kind: 'tabs', group: 'g1' } });
step({ type: 'add-panel', panel: { id: 'console', title: 'Console' }, to: { kind: 'edge', group: 'g1', side: 'bottom', ids: { group: 'g2', split: 's1' } } });
step({ type: 'detach', panel: 'console', root: 'tool-window', ids: { group: 'g3' } });

// Which panels does each window show, and where is one panel? Reading order: group after group as the layout lays
// them out, the tabs of a group in tab order. A root the workspace does not have reads as undefined, not as [].
const layout = Object.fromEntries(Object.keys(ws.roots).map((root) => [root, panelsOf(ws, root)]));
console.log(JSON.stringify({ layout, consoleIsIn: rootOf(ws, 'console'), misspelled: panelsOf(ws, 'tool-windw') ?? null }));
