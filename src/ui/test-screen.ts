// The test screen: one question at a time, and the navigation.
import type { StateOf } from '../core/app-state.ts';
import { viewTest } from '../core/test-session.ts';
import { heading } from './elements.ts';
import type { Screen, Send } from './screen.ts';
import { text } from './text.ts';

export function createTestScreen(_send: Send): Screen<StateOf<'test'>> {
  const title = heading(1, '');
  return {
    element: title,
    update({ session }) {
      const { position, testLength } = viewTest(session);
      title.textContent = text.position(position, testLength);
      return title;
    },
  };
}
