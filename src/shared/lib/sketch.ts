/** Shapes of a sketch, as SVG paths in pixels from the top left corner of the element. */
export type Sketch = {
  /** One stroke per line of text. */
  text: string;
  /** Outline of each part that has an edge. */
  boxes: string;
};

/**
 * Sketches an element from what is on the page: a stroke where each line of text is, and the outline of each box.
 * The drawing always matches the finished thing, in every language and at every width, and nobody has to draw it.
 */
export function sketchOf(root: Element): Sketch {
  const { left, top } = root.getBoundingClientRect();
  const round = Math.round;

  let text = '';
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    range.selectNodeContents(walker.currentNode);
    for (const line of range.getClientRects()) {
      if (line.width < 2) continue;
      text += `M${round(line.left - left)} ${round(line.top - top + line.height / 2)}h${round(line.width)}`;
    }
  }

  let boxes = '';
  for (const element of root.querySelectorAll('[data-box], button, input')) {
    const box = element.getBoundingClientRect();
    if (!box.width) continue;
    const [width, height] = [round(box.width), round(box.height)];
    boxes += `M${round(box.left - left)} ${round(box.top - top)}h${width}v${height}h${-width}z`;
  }
  return { text, boxes };
}
