// The app's current state, and the screen that shows it (D-6).
import { initialState, updateApp } from '../core/app-state.ts';
import type { AppAction, AppState, StateOf } from '../core/app-state.ts';
import type { RandomSource } from '../core/shuffle.ts';
import { createMainScreen } from './main-screen.ts';
import { createReviewScreen } from './review-screen.ts';
import type { Screen, Send } from './screen.ts';
import { createTestScreen } from './test-screen.ts';

type ScreenName = AppState['screen'];

const createScreen: { readonly [Name in ScreenName]: (send: Send) => Screen<StateOf<Name>> } = {
  setup: createMainScreen,
  test: createTestScreen,
  review: createReviewScreen,
};

/** Makes the browser ask before it closes, reloads or leaves the page. The browser sets the words. */
function askBeforeLeaving(event: BeforeUnloadEvent): void {
  event.preventDefault();
}

/** Starts the app inside `root`. */
export function startApp(root: HTMLElement, random: RandomSource): void {
  let state = initialState;
  let shown: { readonly name: ScreenName; readonly screen: Screen<AppState> } | null = null;

  /** Shows the state, and returns what takes the focus, or null. */
  function show(): HTMLElement | null {
    if (shown?.name !== state.screen) {
      // The screen gets only the states that have its name, so it never sees another one.
      shown = { name: state.screen, screen: createScreen[state.screen](send) as Screen<AppState> };
      root.replaceChildren(shown.screen.element);
      // Only a test would be lost (TQ-14).
      if (state.screen === 'test') window.addEventListener('beforeunload', askBeforeLeaving);
      else window.removeEventListener('beforeunload', askBeforeLeaving);
    }
    return shown.screen.update(state);
  }

  function send(action: AppAction): void {
    state = updateApp(state, action, random);
    // Also when the state is the same: a control can't stay different from it.
    const reading = show();
    if (reading === null) return;
    window.scrollTo(0, 0);
    reading.focus({ preventScroll: true });
  }

  // The focus stays where the browser puts it when the page opens.
  show();
}
