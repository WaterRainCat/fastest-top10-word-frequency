# fastest-top10-word-frequency

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/WaterRainCat/fastest-top10-word-frequency/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/WaterRainCat/fastest-top10-word-frequency/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

An entry for the make.fun **Fastest Top-10 Word Frequency Sprint in Node**:
find the top 10 most frequent lowercase ASCII words across a huge text
stream, least CPU wins.

## How it works

`main.ts` (plain JavaScript, run by Node 22 as `node main.ts`) reads the
only `.in` file in the input directory (`MAKEFUN_INPUT_DIR`, else `/input`)
and writes `<output>/<id>.out` (`MAKEFUN_OUTPUT_DIR`, else `/output`), one
`<word> <count>` line per word, count descending then word ascending.

The input is scanned once as raw bytes. Words are hashed into an
open-addressing table that stores only each distinct word's first offset,
length and count — no string is allocated per token. Only the candidates
that can reach the top 10 get their word materialised, for the
lexicographic tie-break. Standard library only, no network.

See `IDEA.md` for the design notes and verification.
