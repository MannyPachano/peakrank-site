/*
 * Split a run of prose into paragraphs at sentence boundaries.
 *
 * 040: "Paragraphs over about 60 words or 3 sentences. Split them." Some of
 * that prose is written as one string in src/data (a trade's intro, a town's
 * blurb), so the template is the only place it can be broken up. Nothing is
 * reworded here: the sentences come out in the order they went in, with a
 * paragraph break put between them.
 */

const MAX_WORDS = 60;
const MAX_SENTENCES = 3;

/*
 * A sentence ends at . ! or ? followed by a space and a capital, a digit or an
 * opening quote. Requiring what comes next keeps "$799 a month." joined to its
 * own sentence and leaves an abbreviation mid-sentence alone.
 */
const BOUNDARY = /(?<=[.!?](?:["'\u2019\u201d])?)\s+(?=["'\u2018\u201c]?[A-Z0-9])/;

const words = (s: string): number => s.trim().split(/\s+/).length;

export function splitProse(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed === "") return [];
  const sentences = trimmed.split(BOUNDARY).filter((s) => s.trim() !== "");
  if (sentences.length <= 1) return [trimmed];

  const out: string[][] = [];
  let run: string[] = [];
  let runWords = 0;

  for (const sentence of sentences) {
    const n = words(sentence);
    const wouldBeLong = run.length > 0 && (run.length >= MAX_SENTENCES || runWords + n > MAX_WORDS);
    if (wouldBeLong) {
      out.push(run);
      run = [];
      runWords = 0;
    }
    run.push(sentence);
    runWords += n;
  }
  if (run.length > 0) out.push(run);

  /*
   * A trailing paragraph of one short sentence reads as an orphan. Move the
   * last sentence of the paragraph before it down, rather than merging the
   * two: merging put a fourth sentence back into a paragraph that already had
   * three, which is the limit this function exists to keep.
   */
  if (out.length > 1) {
    const last = out[out.length - 1];
    const prev = out[out.length - 2];
    if (last.length === 1 && words(last[0]) <= 12 && prev.length > 1) {
      last.unshift(prev.pop() as string);
    }
  }

  return out.map((para) => para.join(" "));
}
