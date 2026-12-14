// Fastest Top-10 Word Frequency Sprint in Node.
//
// Reads the only file in /input (ASCII: lowercase a-z words separated
// by spaces, tabs, LFs and CRs) and writes the ten most frequent
// words to /output/<id>.out, one "word count" per line, highest
// count first and ties in ascending byte order.
//
// The file is read whole as latin1 so every byte is one character,
// then a single /[a-z]+/g scan cuts the words: whitespace runs,
// leading/trailing whitespace and a final word with no LF after it
// all fall out of the scan with no special cases. Words are counted
// in a Map, so "constructor" and hash-colliding words count right,
// and counts are plain numbers, so they pass 65,535 cleanly. Only
// the best ten are kept while walking the Map: a candidate enters
// only if it beats the current tenth on count, or ties it and sorts
// earlier, which keeps every tie at the 10th count honest without
// sorting tens of thousands of distinct words.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
if (!name) {
  throw new Error("no .in file in /input");
}
const text = readFileSync(inputDir + "/" + name, "latin1");

const counts = new Map<string, number>();
const words = text.match(/[a-z]+/g) ?? [];
for (const word of words) {
  counts.set(word, (counts.get(word) ?? 0) + 1);
}

// best stays sorted throughout: count descending, word ascending.
// Plain
// string comparison is byte order here because words are a-z only,
// and a word that begins another sorts first, as required.
const best: Array<[string, number]> = [];
for (const [word, count] of counts) {
  if (best.length === 10) {
    const tenth = best[9];
    if (count < tenth[1] || (count === tenth[1] && word > tenth[0])) {
      continue;
    }
  }
  let at = best.length;
  while (at > 0) {
    const prev = best[at - 1];
    if (prev[1] > count || (prev[1] === count && prev[0] < word)) {
      break;
    }
    at -= 1;
  }
  best.splice(at, 0, [word, count]);
  if (best.length > 10) {
    best.pop();
  }
}

mkdirSync("/output", { recursive: true });
const outName = name.slice(0, -3) + ".out";
const answer = best.map(([word, count]) => word + " " + count).join("\n");
writeFileSync("/output/" + outName, answer === "" ? "" : answer + "\n");
