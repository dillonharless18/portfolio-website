// Regenerates lib/ai/resume.ts from the resume PDF that the site serves, so the
// AI chat always answers from the same resume visitors download.
// Runs before every build (see "prebuild" in package.json), or by hand: npm run resume:sync

import { readFile, writeFile } from "node:fs/promises";
import { extractText, getDocumentProxy } from "unpdf";

const RESUME_PDF = "public/Dillon-Harless-Resume.pdf";
const OUTPUT = "lib/ai/resume.ts";
// A real resume is several thousand characters. Far less means the PDF has no
// text layer (e.g. a scan), and the chatbot would silently know nothing.
const MIN_EXPECTED_CHARS = 1000;

const escapeForTemplateLiteral = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

const syncResume = async () => {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(RESUME_PDF)), {
    verbosity: 0,
  });
  const { text: pages } = await extractText(pdf, { mergePages: false });

  const text = pages
    .join("\n")
    .split("\n")
    .map((line) => line.trimEnd())
    // The PDF's bullet glyph comes out of text extraction as a lone "l".
    .map((line) => line.replace(/^l /, "- "))
    .join("\n")
    .trim();

  if (text.length < MIN_EXPECTED_CHARS) {
    throw new Error(
      `Only ${text.length} characters of text found in ${RESUME_PDF}. Is it a scanned image?`,
    );
  }

  await writeFile(
    OUTPUT,
    `// GENERATED from ${RESUME_PDF} by scripts/sync-resume.ts. Do not edit by hand:\n` +
      `// replace the PDF and run \`npm run resume:sync\` (builds do this automatically).\n\n` +
      `export const RESUME_TEXT = \`${escapeForTemplateLiteral(text)}\`;\n`,
  );

  console.log(`✅ ${OUTPUT} updated from ${RESUME_PDF} (${text.length} characters)`);
};

syncResume().catch((err) => {
  console.error("❌ Could not read the resume PDF");
  console.error(err);
  process.exit(1);
});
