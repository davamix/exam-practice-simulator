// Creates the page's elements. Text goes in only as text nodes, never as HTML (D-9).

/** A new element with this class and these children. A string becomes a text node, never HTML (D-9). */
export function element<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag, className: string, ...children: (Node | string)[]
): HTMLElementTagNameMap[Tag] {
  const created = document.createElement(tag);
  if (className !== '') created.className = className;
  created.append(...children);
  return created;
}

/** A button that only does this: it never submits a form. */
export function button(label: string, onClick: () => void): HTMLButtonElement {
  const created = element('button', '', label);
  created.type = 'button';
  created.addEventListener('click', onClick);
  return created;
}

/** A heading that can take the focus when its screen is new (P3-D1). Tab never stops at it. */
export function heading(level: 1 | 2, className: string, ...children: (Node | string)[]): HTMLHeadingElement {
  const created = element(`h${level}`, className, ...children);
  created.tabIndex = -1;
  return created;
}
