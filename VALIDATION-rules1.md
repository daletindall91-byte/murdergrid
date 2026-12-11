# Puzzle validation report

Generated 2026-12-11T08:50:46.865Z by `npm run validate`.

Rules version 1. Checks per puzzle: every clue names a room or object that exists on the map; the share code carries the rules version; independent exact solver finds exactly one solution equal to the hidden one; every clue is true; no two people share a row/column; nobody on a blocked square; victim's area holds exactly the victim and the murderer; rooms are connected; objects stay inside one room; the human-style deducer solves it within the difficulty's technique cap; every character has a clue; share code round-trips. Every 4th puzzle is solved start-to-finish using only the hint engine (each hint checked against the solver's solution) and a deliberately wrong placement is checked to be flagged. Every 25th puzzle is regenerated from its seed to confirm determinism.

| Difficulty | Generated | Passed all checks | Avg gen time | p95 | Max | Hardest technique needed (L1..L5) | Avg people | Avg statements/card | Hint-driven solves | Mistake checks | Determinism checks |
|---|---|---|---|---|---|---|---|---|---|---|---|
| beginner | 400 | 400 | 4 ms | 12 ms | 31 ms | 400 / 0 / 0 / 0 / 0 | 4.5 | 1.50 | 100 (452 hints) | 100 | 16 |
| easy | 400 | 400 | 11 ms | 29 ms | 105 ms | 130 / 270 / 0 / 0 / 0 | 6.5 | 1.46 | 100 (654 hints) | 100 | 16 |
| medium | 400 | 400 | 60 ms | 154 ms | 394 ms | 0 / 2 / 398 / 0 / 0 | 8.5 | 1.62 | 100 (840 hints) | 100 | 16 |
| hard | 400 | 400 | 313 ms | 730 ms | 1142 ms | 0 / 0 / 251 / 149 / 0 | 11.0 | 1.77 | 100 (1104 hints) | 100 | 16 |
| expert | 200 | 200 | 4115 ms | 9787 ms | 18059 ms | 0 / 0 / 0 / 14 / 186 | 13.9 | 1.93 | 50 (697 hints) | 50 | 8 |

Total: 1800 puzzles generated, 1800 passed every check (100.00%).
Duplicate puzzle fingerprints: 0. Duplicate room layouts: 42 of 1702 distinct.
Wall time: 267 s on 4 workers.
