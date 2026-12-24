/** Black or white, whichever is easier to read on a color like `#4ade80`. */
export function textColorOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  // The luminance that has the same WCAG contrast with both.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179
    ? 'var(--p-surface-900)'
    : 'var(--p-surface-0)';
}
