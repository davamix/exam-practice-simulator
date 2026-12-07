// What the app and its three screens know about each other.
import type { AppAction, AppState } from '../core/app-state.ts';

/** Changes the state with an action of the user, and shows the result. */
export type Send = (action: AppAction) => void;

/** One of the three screens. */
export interface Screen<State extends AppState> {
  readonly element: HTMLElement;
  /**
   * Shows the state, changing only what is different. Returns the element that takes the focus when what the user
   * reads is new, or null when the focus stays where it is.
   */
  update(state: State): HTMLElement | null;
}
