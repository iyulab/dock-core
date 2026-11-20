import type { Node, PanelId, RootId, Workspace } from './types.ts';
import { own } from './guards.ts';

/**
 * Pure reads over a workspace: where the panels are, without walking the tree by hand. They never change the
 * workspace and need nothing but the data.
 */

/** Every group of a node, in reading order: a split's children one after another, left to right or top to bottom. */
function* groupsOf(node: Node | null): Generator<Extract<Node, { kind: 'tabs' }>> {
  if (!node) return;
  if (node.kind === 'tabs') yield node;
  else for (const child of node.children) yield* groupsOf(child);
}

/**
 * The panels a root shows, in reading order: group after group as the layout lays them out, the tabs of a group in
 * tab order. An empty root gives `[]`; a root the workspace does not have gives `undefined`, so a misspelled root id
 * cannot pass for an empty window.
 */
export function panelsOf(workspace: Workspace, root: RootId): PanelId[] | undefined {
  const found = own(workspace.roots, root);
  if (!found) return undefined;
  const out: PanelId[] = [];
  for (const group of groupsOf(found.node)) out.push(...group.panels);
  return out;
}

/** The root that holds a panel, or `undefined` when the workspace has no such panel. */
export function rootOf(workspace: Workspace, panel: PanelId): RootId | undefined {
  for (const root of Object.values(workspace.roots)) {
    for (const group of groupsOf(root.node)) if (group.panels.includes(panel)) return root.id;
  }
  return undefined;
}
