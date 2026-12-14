# Idea — Fastest Top-10 Word Frequency Sprint in Node

Task: read lowercase ASCII words (a–z, whitespace-separated) from the only
file in the input directory, write the top 10 most frequent words to
`<output>/<id>.out` as `<word> <count>` lines, count descending then word
ascending; fewer than 10 distinct words prints all of them. Every hidden
case must pass under its cap; lowest total CPU wins.

## Approach

- One pass over the raw bytes. A word is a maximal run of `a`–`z` bytes;
  everything else is a separator, which covers spaces, tabs, newlines and
  carriage returns without a regex or `split` (both allocate a string per
  token — the main cost on multi-megabyte streams).
- Distinct words live in an open-addressing hash table keyed by FNV-1a over
  the word bytes plus length. A slot stores only the offset of the first
  occurrence, its length and its count, so counting allocates nothing per
  token and never builds a `Map` of strings (which also sidesteps
  prototype keys like `constructor`, present in the examples).
- The table is pre-sized from the input length and doubles at 70% load.
- Selection avoids sorting every distinct word: the 10th-largest count is
  found with a fixed-size insertion list, only entries at or above that
  count become candidates, and only those get their word string
  materialised for the lexicographic tie-break.

## Verification

- All four public examples (`ex1-brief`, `ex2-edges`, `ex3-few`,
  `p1-practice`) byte-match the reference outputs.
- A synthetic 28 MB / 4M-token Zipf stream matches a Python `Counter`
  reference exactly and runs in ~0.41 s wall on this machine.
- Empty / whitespace-only input produces an empty output file.
