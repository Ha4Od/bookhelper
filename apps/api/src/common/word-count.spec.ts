import { countWords } from './word-count';

describe('Counting words', () => {
  test('Hello World', () => {
    expect(countWords('Hello World')).toBe(2);
  });
  test('Hello - World', () => {
    expect(countWords('Hello - World')).toBe(2);
  });
  test('Empty string', () => {
    expect(countWords('')).toBe(0);
  });
  test('Empty space string', () => {
    expect(countWords('             ')).toBe(0);
  });
  test('Hello', () => {
    expect(countWords('Hello')).toBe(1);
  });
  test('  Hell o Wo rld   ', () => {
    expect(countWords('Hell o Wo rld')).toBe(4);
  });
  test('—', () => {
    expect(countWords('—')).toBe(0);
  });
  test('He—llo', () => {
    expect(countWords('He—llo')).toBe(1);
  });
  test('Hello   world     hello', () => {
    expect(countWords('Hello   world   ' + 'hello')).toBe(3);
  });
  test('"Hello my friend" — he said', () => {
    expect(countWords('Hello my friend" — he said')).toBe(5);
  });
});
