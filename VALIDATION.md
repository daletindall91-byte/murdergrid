# Puzzle validation report

Generated 2026-12-11T08:19:28.551Z by `npm run validate`.

Rules version 2. Checks per puzzle: every clue names a room or object that exists on the map; the share code carries the rules version; independent exact solver finds exactly one solution equal to the hidden one; every clue is true; no two people share a row/column; nobody on a blocked square; victim's area holds exactly the victim and the murderer; rooms are connected; objects stay inside one room; the human-style deducer solves it within the difficulty's technique cap; every character has a clue; share code round-trips. Every 4th puzzle is solved start-to-finish using only the hint engine (each hint checked against the solver's solution) and a deliberately wrong placement is checked to be flagged. Every 25th puzzle is regenerated from its seed to confirm determinism.

| Difficulty | Generated | Passed all checks | Avg gen time | p95 | Max | Hardest technique needed (L1..L5) | Avg people | Avg statements/card | Hint-driven solves | Mistake checks | Determinism checks |
|---|---|---|---|---|---|---|---|---|---|---|---|
| beginner | 2400 | 2397 | 4 ms | 13 ms | 34 ms | 2400 / 0 / 0 / 0 / 0 | 4.5 | 1.42 | 600 (2726 hints) | 597 | 96 |
|  | failures: {"mistakeNotDetected":3} | mistakeNotDetected: B0-1XXEGUO-2  ; mistakeNotDetected: B0-M7F8HS-2  ; mistakeNotDetected: B5-4TTDJK-2  | | | | | | | | | |
| easy | 2400 | 2399 | 10 ms | 27 ms | 105 ms | 811 / 1589 / 0 / 0 / 0 | 6.5 | 1.44 | 600 (3883 hints) | 599 | 96 |
|  | failures: {"mistakeNotDetected":1} | mistakeNotDetected: EB-NMTHWK-2  | | | | | | | | | |
| medium | 2100 | 2100 | 55 ms | 145 ms | 332 ms | 0 / 6 / 2094 / 0 / 0 | 8.5 | 1.62 | 525 (4460 hints) | 525 | 84 |
| hard | 1800 | 1788 | 306 ms | 732 ms | 1945 ms | 0 / 0 / 1116 / 684 / 0 | 11.0 | 1.75 | 450 (4949 hints) | 448 | 72 |
|  | failures: {"hintLeaksAnswer":10,"mistakeNotDetected":2} | hintLeaksAnswer: H6-150FCUS-2  ; mistakeNotDetected: H1-12P9FCG-2  ; hintLeaksAnswer: H5-CV0R70-2  | | | | | | | | | |
| expert | 1300 | 1281 | 3903 ms | 9323 ms | 22089 ms | 0 / 0 / 0 / 101 / 1199 | 13.9 | 1.93 | 325 (4521 hints) | 325 | 52 |
|  | failures: {"hintLeaksAnswer":19} | hintLeaksAnswer: XA-1QW5X28-2  ; hintLeaksAnswer: X7-12X7CDC-2  ; hintLeaksAnswer: XB-1FE9ES-2  | | | | | | | | | |

Total: 10000 puzzles generated, 9965 passed every check (99.65%).
Duplicate puzzle fingerprints: 0. Duplicate room layouts: 302 of 9016 distinct.
Wall time: 1559 s on 4 workers.
