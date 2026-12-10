/*
================================================================================
  1466. Reorder Routes to Make All Paths Lead to the City Zero  (Graphs - DFS)
  Date closed: 12/10/2026
  Submitted: [NOT CONFIRMED -- fill in the date once LeetCode shows Accepted]
  Status: GUIDED
          Attestation: taught solution-first on 12/09; solution viewed again on
          12/10 before the verbal rep (disclosed). Verbal rep given 12/10 with
          the mechanics right and the derivation ladder ("it's a tree") missing.
          Not yet typed from a blank file.
          Ownership debt: cold solve from a blank file, weekend batch.
================================================================================

PROBLEM (paraphrased):
  There are n cities numbered 0 to n-1 and n-1 one-way roads, laid out so that
  every city is connected to every other if you ignore direction. Return the
  smallest number of roads whose direction must be flipped so that every city
  can drive to city 0.

CONSTRAINTS:
  - 2 <= n <= 5 * 10^4
  - connections.length == n - 1
  - connections[i].length == 2
  - 0 <= a_i, b_i <= n - 1
  - a_i != b_i

--------------------------------------------------------------------------------
STEP 1: CONSTRAINTS (ritual)
  - 2 <= n <= 5 * 10^4    -> BANS nested loops over cities: 50,000 x 50,000 =
                             2,500,000,000 steps. Needs one pass. (Say it as
                             "five times ten to the fourth.")
  - connections.length
    == n - 1              -> GIFTS the whole problem. n cities joined by exactly
                             n-1 roads, all connected, is a TREE. A tree has
                             exactly one route between any two cities, so there
                             is nothing to choose and nothing to optimize.
  - connections[i] is a
    pair [a, b]           -> GIFTS direction as data: the road runs a -> b.
                             WARNS that a list of pairs cannot answer "who is
                             next to city X?" without scanning everything, so
                             build an adjacency list first.
  - a_i != b_i            -> GIFTS no road from a city to itself.
  - depth <= n <= 50,000  -> WARNS on recursion: if the cities form one long
                             line, the call stack goes 50,000 deep, past the
                             ~10,000 frame figure used in the 841 file. The
                             recursive version is the one taught and is the
                             commonly accepted form on LeetCode; the safe
                             rewrite is an explicit stack array (same swap as
                             841 Keys and Rooms, version 2).

STEP 2: ONE PLAIN SENTENCE
  Return the number of roads that point away from city 0. (Unit = one road
  flipped -- an EDGE count, not a city count.)

STEP 3: PATTERN CUE
  Graph DFS (Graphs - DFS), shape "one sweep from a fixed start on an undirected
  copy, with the real direction carried as a cost."
  Phrase found: "n cities ... and n - 1 roads such that there is only one way to
  travel between two different cities."
  Each city is a node; each road is an edge.

  Distinction vs 841 Keys and Rooms: 841 walks the edges in the direction they
  are given and only asks whether everything was reached. 1466 must walk every
  road in BOTH directions to reach every city, so it stores each road twice and
  remembers which of the two copies is the real one.

INTUITION
  The key realization is that the map is a tree, so every city has exactly one
  route to city 0, which means every road has exactly one correct direction --
  toward 0 -- and I only have to walk outward from 0 once and count the roads
  that point the same way I am walking.

APPROACH
  1. Build an adjacency list with one row per city. Each entry in a row is a
     pair: the neighbouring city, and a cost.
  2. For every road a -> b, store it twice:
       - in a's row: [b, 1]. Leaving a for b follows the real arrow. When I am
         walking outward from 0, a real arrow pointing outward is a road facing
         the wrong way, so it costs 1 flip.
       - in b's row: [a, 0]. Leaving b for a goes against the real arrow, which
         means the real arrow already points back toward where I came from.
         Costs 0.
     (Cost 1 at the arrow's tail, cost 0 at the arrow's head.)
  3. Keep a set of cities already entered, and a flips counter starting at 0.
  4. The helper takes a city, marks it in the set on entry, then reads that
     city's row. For each neighbour not in the set, add that entry's cost to
     flips and recurse into the neighbour.
  5. The set is what stops the walk from going back up the road it just came
     down. That is why storing every road twice does not double count: each
     road is crossed once, in the outward direction only.
  6. Call the helper on city 0 and return flips.

STEP 0 ROWS (trace of n = 6, [[0,1],[1,3],[2,3],[4,0],[4,5]], expected 3)
  Unit = one road flipped.

  Adjacency list after the build:
    0: [1,1] [4,0]
    1: [0,0] [3,1]
    2: [3,1]
    3: [1,0] [2,0]
    4: [0,1] [5,1]
    5: [4,0]

  # | where             | city | entry  | action                        | set           | flips
  1 | helper(0)         | 0    | -      | mark 0                        | {0}           | 0
  2 | helper(0)         | 0    | [1,1]  | 1 unseen -> +1, enter         | {0}           | 1
  3 | helper(1)         | 1    | [0,0]  | mark 1; 0 already in set      | {0,1}         | 1
  4 | helper(1)         | 1    | [3,1]  | 3 unseen -> +1, enter         | {0,1}         | 2
  5 | helper(3)         | 3    | [1,0]  | mark 3; 1 already in set      | {0,1,3}       | 2
  6 | helper(3)         | 3    | [2,0]  | 2 unseen -> +0, enter         | {0,1,3}       | 2
  7 | helper(2)         | 2    | [3,1]  | mark 2; 3 already in set      | {0,1,3,2}     | 2
  8 | back in helper(0) | 0    | [4,0]  | 4 unseen -> +0, enter         | {0,1,3,2}     | 2
  9 | helper(4)         | 4    | [0,1]  | mark 4; 0 already in set      | {0,1,3,2,4}   | 2
 10 | helper(4)         | 4    | [5,1]  | 5 unseen -> +1, enter         | {0,1,3,2,4}   | 3
 11 | helper(5)         | 5    | [4,0]  | mark 5; 4 already in set      | {0,1,3,2,4,5} | 3
 12 | return            | -    | -      | -                             | all six       | 3

  Rows 3, 5, 7, 9 and 11 are the set refusing to walk back up the road just
  taken. Row 9 is the important one: that entry has cost 1 and is NOT counted,
  because it is skipped before the cost is ever added.

  Extra cases:
  n = 5, [[1,0],[1,2],[3,2],[3,4]]  -> 2
  n = 3, [[1,0],[2,0]]              -> 0  (every road already points at 0)
  n = 2, [[0,1]]                    -> 1  (the only road points away)

COMPLEXITY (evidence first, then label)
  Time:  (number of calls) x (cost of one call). The helper is called once per
         city, because a city is marked on entry and never entered again -- that
         is n calls. One call reads its own row once. All the rows together hold
         2 entries per road, so 2(n - 1) entries are read in total across every
         call. Building the list is one pass over n - 1 roads. n + 2(n - 1) +
         (n - 1) -> O(n).
  Space: photo at the deepest moment: the adjacency list holds 2(n - 1) entries,
         the set holds at most n cities, and the call stack holds at most one
         frame per city in a single line of cities, so at most n frames. Three
         things, each O(n) -> O(n). (Not "O(n + h)": the depth h can never be
         larger than n.)

  Scale note: this is linear in the number of cities because a tree has n - 1
  edges, so V + E collapses to about 2n. The part that does not scale is the
  recursion: time is fine at 50,000 cities, but depth is the limit, and at a
  larger n the helper becomes an explicit stack array on the heap.

TRAPS ON RECORD
  - Skipping the word "tree." n - 1 roads plus "all connected" is the whole
    derivation; without it there is no reason the count is the minimum.
  - Putting the costs on the wrong copies. Cost 1 goes in the row of the city
    the real arrow LEAVES (the tail); cost 0 goes in the row of the city the
    real arrow ENTERS (the head).
  - Adding the cost before checking the set. The cost is added only for a
    neighbour that has not been entered; otherwise every road is counted from
    both ends.
  - Marking after the loop instead of on entry, which lets the walk bounce back
    and forth along one road forever.
  - Calling it a queue pattern. There is no queue. It is DFS on an undirected
    copy with the real direction stored as a cost.
  - Saying "edge case" when the word is "edge."
  - Array.from({ length: n }, () => []) -- the first argument sets how many
    slots; the second is a function run once per slot, and what it returns
    fills that slot, so every city gets its OWN empty row. new Array(n).fill([])
    would hand every city the SAME row.
================================================================================
*/

function minReorder(n: number, connections: number[][]): number {
  const graph: [number, number][][] = Array.from({ length: n }, () => []);

  for (const [a, b] of connections) {
    graph[a].push([b, 1]);
    graph[b].push([a, 0]);
  }

  const visited = new Set<number>();
  let flipped = 0;

  function dfs(city: number): void {
    visited.add(city);

    for (const [next, cost] of graph[city]) {
      if (!visited.has(next)) {
        flipped += cost;
        dfs(next);
      }
    }
  }

  dfs(0);
  return flipped;
}
