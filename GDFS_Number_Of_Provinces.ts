/*
================================================================================
  547. Number of Provinces  (Graphs - DFS)
  Date closed: 12/08/2026
  Status: GUIDED. Submitted and accepted on LeetCode.
          Attestation: wrote the skeleton from a blank file unaided (outer loop,
          counter, visited set, helper signature, the increment placement);
          assists: helper body supplied by Claude, pattern cue supplied by
          Claude. No decks, no prior code.
          History: 12/04 taught, never typed. 12/08 typed + submitted, GUIDED.
          Ownership debt: cold solve from a blank file, weekend batch.
================================================================================

PROBLEM (paraphrased):
  Given an n x n matrix where isConnected[i][j] === 1 means city i and city j are
  directly connected, return how many provinces there are. A province is a group
  of cities that are all reachable from one another.

CONSTRAINTS:
  - 1 <= n <= 200
  - n === isConnected.length === isConnected[i].length
  - isConnected[i][j] is 1 or 0
  - isConnected[i][i] === 1
  - isConnected[i][j] === isConnected[j][i]

--------------------------------------------------------------------------------
STEP 1: CONSTRAINTS (ritual)
  - 1 <= n <= 200         -> PERMITS n^2: 200 x 200 = 40,000 reads, trivial.
                             Even n^3 = 8,000,000 would pass. No pressure to
                             optimize past the obvious scan.
  - matrix is n x n       -> WARNS that n^2 is the FLOOR, not a weakness. The
                             input itself is n^2 numbers and any one of them can
                             change the answer, so every correct solution must
                             read all n^2 entries.
  - depth <= n <= 200     -> GIFTS recursion: the call stack can go at most 200
                             deep (a chain of 200 cities), so recursing is safe.
  - isConnected[i][j]
    === isConnected[j][i] -> GIFTS an undirected graph: scanning one row is
                             enough. No need to check the mirror entry.
  - isConnected[i][i]
    === 1                 -> GIFTS a harmless self-loop: when the helper scans
                             city i's row it sees city i itself, but i is
                             already in the set by then, so it is skipped. No
                             special case needed.
  - values are 0 or 1     -> GIFTS a simple check: === 1 is enough.

STEP 2: ONE PLAIN SENTENCE
  Return the number of separate groups of connected cities. (Unit = one province,
  i.e. one group of mutually reachable cities -- NOT a city and NOT an edge.)

STEP 3: PATTERN CUE
  Connected components via DFS (Graphs - DFS), shape "roll call + sweep."
  Phrase found: "a province is a group of directly or indirectly connected
  cities and no other cities outside of the group."
  Each city is a node; isConnected is an adjacency matrix; each 1 in a row is an
  edge to a neighbor.

INTUITION
  The key realization is that counting groups means counting how many times I
  have to start a brand-new walk, because one walk from any city reaches that
  city's entire group and nothing else.

APPROACH
  1. Keep two things: provinces (the answer) and a set recording every city
     already visited.
  2. Run a for loop across all cities. This loop is the roll call: it asks "has
     anyone already reached this city?"
  3. If the city is NOT in the set, it belongs to a group nobody has counted
     yet, so increment provinces, mark the city, and hand it to the helper.
  4. The helper scans that city's row. For every neighbor that is connected and
     unvisited, mark it and recurse into it. The helper counts nothing -- its
     only job is to mark every city reachable from the starting city.
  5. Because the helper marked the whole group, every other member of that group
     is already in the set when the roll call reaches it, so it is skipped and
     the group is counted exactly once.
  6. Return provinces.

STEP 0 ROWS (trace of [[1,1,0],[1,1,0],[0,0,1]], expected 2)
  # | where              | city | row     | action                  | set     | provinces
  1 | outer loop i=0     | 0    | -       | not in set -> count it  | {0}     | 1
  2 | helper(0)          | 0    | [1,1,0] | city 1 is a 1, unseen   | {0,1}   | 1
  3 | helper(1)          | 1    | [1,1,0] | city 0 already in set   | {0,1}   | 1
  4 | back in helper(0)  | 0    | [1,1,0] | city 2 is a 0, skip     | {0,1}   | 1
  5 | outer loop i=1     | 1    | -       | ALREADY in set -> skip  | {0,1}   | 1
  6 | outer loop i=2     | 2    | -       | not in set -> count it  | {0,1,2} | 2
  7 | helper(2)          | 2    | [0,0,1] | only itself, nothing new| {0,1,2} | 2  check

  Row 5 is the whole problem. If the outer loop incremented unconditionally the
  answer would be 3.

  Extra cases:
  [[1]]                              -> 1  (one city is its own province)
  [[1,0,0],[0,1,0],[0,0,1]]          -> 3  (no edges, every city alone)
  [[1,1,1],[1,1,1],[1,1,1]]          -> 1  (one walk reaches everybody)

COMPLEXITY (evidence first, then label)
  Time:  the helper is called on each city exactly once -- never zero times
         because the roll call catches any city the recursion missed, and never
         twice because a city is added to the set immediately before the helper
         is called on it. One helper call scans one row, which is n reads of
         constant work. So n calls x n reads = n^2 reads exactly, best case
         equal to worst case -> O(n^2), and this is optimal because the input
         is n^2 values that all have to be read.
  Space: photo at the deepest moment: the set holds at most n cities, and the
         call stack holds at most one frame per city in a single chain, so at
         most n frames -> O(n).

  Scale note: cost is the square of the city count. 200 cities is 40,000 reads;
  10,000 cities is 100,000,000 reads, roughly a second. The matrix is what does
  not scale, not the DFS -- the same graph as an adjacency list is O(V + E).
  At 100,000 cities this recursion would also overflow the stack and the helper
  would be rewritten with an explicit stack array.

TRAPS ON RECORD
  - Incrementing inside the helper. The helper counts nothing. Only the roll
    call increments.
  - Forgetting return provinces (happened 12/08 -- the skeleton ended after the
    loop).
  - Calling the helper without marking the city first, which lets a cycle
    recurse forever.
================================================================================
*/

function findCircleNum(isConnected: number[][]): number {
  let provinces: number = 0;
  const set = new Set<number>();

  function helper(city: number) {
    for (let next = 0; next < isConnected.length; next++) {
      if (isConnected[city][next] === 1 && !set.has(next)) {
        set.add(next);
        helper(next);
      }
    }
  }

  for (let i = 0; i < isConnected.length; i++) {
    if (!set.has(i)) {
      provinces++;
      set.add(i);
      helper(i);
    }
  }

  return provinces;
}

// Quick checks
console.log(
  findCircleNum([
    [1, 1, 0],
    [1, 1, 0],
    [0, 0, 1],
  ]),
); // 2
console.log(
  findCircleNum([
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]),
); // 3
console.log(findCircleNum([[1]])); // 1
console.log(
  findCircleNum([
    [1, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ]),
); // 1
