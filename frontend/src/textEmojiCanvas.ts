/** Transparent Slack PNG, generated without fonts, images, APIs or other dependencies. */
export function renderTextEmoji(text: string, color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser does not support canvas.");
  // Browsers without Intl.Segmenter fall back to code points, so text still renders.
  const segmenter = "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, {granularity: "grapheme"}) : null;
  const split = (word: string) => segmenter
    ? Array.from(segmenter.segment(word), ({segment}) => segment) : Array.from(word);
  const paragraphs = text.replace(/\r\n?/g, "\n").split("\n");
  function layout(size: number) {
    ctx!.font = `700 ${size}px Arial, sans-serif`;
    const lines: string[] = [];
    for (const paragraph of paragraphs) {
      let line = "";
      // Prefer word boundaries, then split overlong words without splitting emoji/accents.
      for (const word of paragraph.match(/\S+\s*|\s+/gu) || [""]) {
        if (line && ctx!.measureText(line + word.trimEnd()).width > 114) {
          lines.push(line.trimEnd()); line = "";
        }
        const graphemes = split(word);
        if (graphemes.length <= 12) {
          line += word;
          continue;
        }
        for (const segment of graphemes) {
          if (line && ctx!.measureText(line + segment).width > 114) {
            lines.push(line.trimEnd()); line = "";
          }
          line += segment;
        }
      }
      lines.push(line.trimEnd());
    }
    return lines;
  }
  let low = 0, high = 96;
  for (let i = 0; i < 16; i++) {
    const size = (low + high) / 2;
    const lines = layout(size);
    if (lines.length * size * 1.25 <= 114 &&
        lines.every(line => ctx.measureText(line).width <= 114)) low = size;
    else high = size;
  }
  const lines = layout(low);
  // A contrasting edge keeps the text readable in both light and dark Slack.
  const [red, green, blue] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  ctx.strokeStyle = red * 0.299 + green * 0.587 + blue * 0.114 > 186 ? "#242424" : "#ffffff";
  ctx.lineWidth = 2 * Math.min(5, low * 0.125);
  ctx.lineJoin = "round";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const lineHeight = low * 1.25;
  const top = (128 - lines.length * lineHeight) / 2;
  const draw = (paint: "strokeText" | "fillText") => lines.forEach((line, i) => {
    const metrics = ctx.measureText(line);
    const ascent = metrics.actualBoundingBoxAscent;
    const descent = metrics.actualBoundingBoxDescent;
    ctx[paint](line, 64, top + i * lineHeight + (lineHeight + ascent - descent) / 2);
  });
  // All edges first, so one line never covers another.
  draw("strokeText");
  draw("fillText");
  return canvas.toDataURL("image/png");
}
