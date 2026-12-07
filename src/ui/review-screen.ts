// The review screen: the score and the failed questions.
import type { StateOf } from '../core/app-state.ts';
import { heading } from './elements.ts';
import type { Screen, Send } from './screen.ts';
import { text } from './text.ts';

export function createReviewScreen(_send: Send): Screen<StateOf<'review'>> {
  const title = heading(1, '');
  return {
    element: title,
    update({ result }) {
      title.textContent = text.score(result);
      return title;
    },
  };
}
