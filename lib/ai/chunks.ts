// One chunk per line, not per sentence: a fact can contain periods (".NET", "Next.js").
export const generateChunks = (input: string): string[] => {
  return input
    .split('\n')
    .map(line => line.trim())
    .filter(line => line !== '');
};
