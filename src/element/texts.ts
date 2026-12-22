import type { Side } from '../model/types.ts';

/**
 * Every text the element shows to the person using the layout. Panel titles are the application's own. What a root
 * that is not in the workspace says is not here: it is addressed to the developer.
 */
export interface DockTexts {
  /** Accessible name of a tab's close control. */
  readonly close: (title: string) => string;
  readonly emptyTitle: string;
  readonly emptyHint: string;
  /** Heading above the reason set in `error`. */
  readonly restoreFailed: string;
  readonly reset: string;
  /** Drop overlay over an empty root. */
  readonly dropHere: string;
  /** Drop overlay over the center of a group. */
  readonly dropInto: string;
  /** Drop overlay over an edge of a group. */
  readonly dropBeside: (side: Side) => string;
}

export const DEFAULT_TEXTS: DockTexts = Object.freeze({
  close: (title: string) => `Close ${title}`,
  emptyTitle: 'No panels in this window',
  emptyHint: 'Drag a tab here to dock it.',
  restoreFailed: 'Couldn’t restore this layout',
  reset: 'Reset layout',
  dropHere: 'dock here',
  dropInto: 'add to group',
  dropBeside: (side: Side) => `split ${side}`,
});
