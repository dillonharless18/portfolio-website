// Splits a knowledge-base entry into the pieces that get embedded and searched.
// One chunk per non-empty line, so a line can hold a whole fact, periods and all
// (".NET", "Next.js", "8.5 minutes"). Write one fact per line.
export const generateChunks = (input: string): string[] => {
  return input
    .split('\n')
    .map(line => line.trim())
    .filter(line => line !== '');
};
