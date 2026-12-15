export interface SplitElement extends HTMLElement {
  _split?: HTMLElement[];
}

/**
 * Splits element text nodes into word spans (`.w`) and optionally character spans (`.c`),
 * keeping aria-label on the parent so assistive technology reads clean prose.
 */
export function splitText(el: HTMLElement | null, mode: 'c' | 'w' = 'c'): HTMLElement[] {
  if (!el) return [];
  const target = el as SplitElement;
  if (target._split) return target._split;

  if (!target.hasAttribute('aria-label') && target.tagName !== 'H1') {
    target.setAttribute('aria-label', (target.textContent ?? '').replace(/\s+/g, ' ').trim());
  }

  const units: HTMLElement[] = [];

  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        const text = child.textContent ?? '';
        text.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const w = document.createElement('span');
          w.className = 'w';
          w.setAttribute('aria-hidden', 'true');
          if (mode === 'w') {
            w.classList.add('c');
            w.textContent = tok;
            units.push(w);
          } else {
            Array.from(tok).forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'c';
              c.textContent = ch;
              w.appendChild(c);
              units.push(c);
            });
          }
          frag.appendChild(w);
        });
        child.parentNode?.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };

  walk(target);
  target._split = units;
  return units;
}
