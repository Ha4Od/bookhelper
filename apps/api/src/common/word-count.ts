export function countWords(str: string): number {
  const words = str.split(/\s+/).filter((word) => {
    return word.match(/[\p{L}\p{N}]/u);
  });
  return words.length;
}
