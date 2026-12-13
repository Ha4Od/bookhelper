export function countWords(str: string): number {
  const matches = str
    .trim()
    .split(/\s+/)
    .filter((word) => {
      return word.match(/[\p{L}\p{N}]/u);
    });
  return str.trim() === '' ? 0 : matches.length;
}
