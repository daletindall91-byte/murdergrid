# Puzzle validation report

Generated 2026-12-11T08:46:19.247Z by `npm run validate`.

Rules version 2. Checks per puzzle: every clue names a room or object that exists on the map; the share code carries the rules version; independent exact solver finds exactly one solution equal to the hidden one; every clue is true; no two people share a row/column; nobody on a blocked square; victim's area holds exactly the victim and the murderer; rooms are connected; objects stay inside one room; the human-style deducer solves it within the difficulty's technique cap; every character has a clue; share code round-trips. Every 4th puzzle is solved start-to-finish using only the hint engine (each hint checked against the solver's solution) and a deliberately wrong placement is checked to be flagged. Every 25th puzzle is regenerated from its seed to confirm determinism.

| Difficulty | Generated | Passed all checks | Avg gen time | p95 | Max | Hardest technique needed (L1..L5) | Avg people | Avg statements/card | Hint-driven solves | Mistake checks | Determinism checks |
|---|---|---|---|---|---|---|---|---|---|---|---|
| beginner | 2400 | 2400 | 4 ms | 13 ms | 53 ms | 2400 / 0 / 0 / 0 / 0 | 4.5 | 1.42 | 600 (2726 hints) | 600 | 96 |
| easy | 2400 | 2400 | 11 ms | 29 ms | 144 ms | 811 / 1589 / 0 / 0 / 0 | 6.5 | 1.44 | 600 (3883 hints) | 600 | 96 |
| medium | 2100 | 2100 | 56 ms | 143 ms | 451 ms | 0 / 6 / 2094 / 0 / 0 | 8.5 | 1.62 | 525 (4460 hints) | 525 | 84 |
| hard | 1800 | 1800 | 295 ms | 673 ms | 1886 ms | 0 / 0 / 1116 / 684 / 0 | 11.0 | 1.75 | 450 (4949 hints) | 450 | 72 |
| expert | 1300 | 1300 | 3595 ms | 8572 ms | 17773 ms | 0 / 0 / 0 / 101 / 1199 | 13.9 | 1.93 | 325 (4521 hints) | 325 | 52 |

Total: 10000 puzzles generated, 10000 passed every check (100.00%).
Duplicate puzzle fingerprints: 0. Duplicate room layouts: 302 of 9016 distinct.
Wall time: 1448 s on 4 workers.
