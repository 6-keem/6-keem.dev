// Helpers for editing rendered markdown in place (contentEditable). Only the
// markdown the About summary uses round-trips: paragraphs and **bold**.

// Markdown of an edited element: <p>/<div> are paragraphs, <strong>/<b> bold,
// <br> (what Enter inserts) a paragraph break. Anything else keeps only its text.
export function htmlToMarkdown(root: HTMLElement): string {
  const blocks: string[] = [];
  let inline = '';
  const flush = () => {
    for (const block of inline.split('\n\n')) if (block.trim()) blocks.push(block.trim());
    inline = '';
  };
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? '').replace(/\u00a0/g, ' ');
    if (!(node instanceof HTMLElement)) return '';
    if (node.tagName === 'BR') return '\n\n';
    const inner = Array.from(node.childNodes).map(walk).join('');
    if (node.tagName === 'STRONG' || node.tagName === 'B') {
      // Bold cannot span paragraphs, and markers must hug the text:
      // `**a **` is not bold in markdown.
      return inner
        .split('\n\n')
        .map((part) => {
          const [, lead, core, trail] = part.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
          return core ? `${lead}**${core}**${trail}` : part;
        })
        .join('\n\n');
    }
    return inner;
  };
  for (const node of Array.from(root.childNodes)) {
    if (node instanceof HTMLElement && (node.tagName === 'P' || node.tagName === 'DIV')) {
      flush();
      inline = walk(node);
      flush();
    } else inline += walk(node);
  }
  flush();
  // Bold runs typed next to each other: **a****b** -> **ab**
  return blocks.join('\n\n').replace(/\*\*\*\*/g, '');
}

// Put the caret where the user clicked, or at the end.
export function placeCaret(el: HTMLElement, point?: { x: number; y: number }) {
  const sel = window.getSelection();
  if (!sel) return;
  let range: Range | null = null;
  if (point) {
    const pos = document.caretPositionFromPoint?.(point.x, point.y);
    if (pos && el.contains(pos.offsetNode)) {
      range = document.createRange();
      range.setStart(pos.offsetNode, pos.offset);
    } else {
      const r = document.caretRangeFromPoint?.(point.x, point.y);
      if (r && el.contains(r.startContainer)) range = r;
    }
  }
  if (range) range.collapse(true);
  else {
    range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}
