import type { MutableNode as MNode, MutableWorkspace } from './types.ts';

/**
 * Brings a (private, mutable) workspace into its normal form:
 * - a tab group without panels disappears;
 * - a split with one child is replaced by that child;
 * - a split nested in a split of the same direction is merged into it;
 * - sizes sum to 1;
 * - `pixels` is present only when a child is fixed. A fixed child keeps its room through all of the above: what replaces
 *   it, or is merged out of it, takes the same pixels.
 * Idempotent, and a no-op on an already normalized workspace.
 */
export function normalize(w: MutableWorkspace): void {
  for (const root of Object.values(w.roots)) root.node = normalizeNode(root.node);
}

function normalizeNode(node: MNode | null): MNode | null {
  if (!node) return null;
  if (node.kind === 'tabs') {
    if (node.panels.length === 0) return null;
    if (!node.panels.includes(node.active)) node.active = node.panels[0] as string;
    return node;
  }
  const children: MNode[] = [];
  const sizes: number[] = [];
  const pixels: (number | null)[] = [];
  node.children.forEach((child, i) => {
    const n = normalizeNode(child);
    const size = node.sizes[i] as number;
    const fixed = node.pixels?.[i] ?? null;
    if (!n) return;
    if (n.kind === 'split' && n.direction === node.direction) {
      const total = n.sizes.reduce((a, b) => a + b, 0);
      const inner = mergedPixels(n.sizes, n.pixels, fixed);
      n.children.forEach((grand, j) => {
        children.push(grand);
        sizes.push((size * (n.sizes[j] as number)) / total);
        pixels.push(inner[j] ?? null);
      });
    } else {
      children.push(n);
      sizes.push(size);
      pixels.push(fixed);
    }
  });
  if (children.length === 0) return null;
  if (children.length === 1) return children[0] as MNode;
  const sum = sizes.reduce((a, b) => a + b, 0);
  node.children = children;
  // Leave sizes alone when they already sum to 1 (within rounding): rescaling them again would shift the last
  // digits on every pass, and a workspace must survive serialization and re-normalization unchanged.
  node.sizes = Math.abs(sum - 1) <= 1e-9 ? sizes : sizes.map((s) => s / sum);
  if (pixels.some((p) => p !== null)) node.pixels = pixels;
  else delete node.pixels;
  return node;
}

/** The pixels of a nested split's children once they stand in the split around it, in which it was `fixed` (or not). */
function mergedPixels(sizes: readonly number[], own: readonly (number | null)[] | undefined, fixed: number | null): (number | null)[] {
  const pixels = sizes.map((_, i) => own?.[i] ?? null);
  if (fixed === null) return pixels;
  const taken = pixels.reduce<number>((a, p) => a + (p ?? 0), 0);
  const shares = sizes.reduce((a, s, i) => (pixels[i] === null ? a + s : a), 0);
  if (shares === 0) return pixels.map((p) => ((p ?? 0) * fixed) / taken); // every child was fixed: it was filled in proportion
  const rest = fixed - taken;
  return pixels.map((p, i) => p ?? (rest > 0 ? (rest * (sizes[i] as number)) / shares : null));
}
