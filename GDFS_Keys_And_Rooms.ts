/*
================================================================================
  841. Keys and Rooms  (Graphs - DFS)
  Date closed: 12/08/2026
  Submitted: 12/03/2026 (accepted on LeetCode)
  Status: [NEEDS ATTESTATION -- fill in before this file is final]
          Attestation: blank file? / decks? / AI? / prior code? / assists?
          Note: BOTH versions are below -- recursive (matches the 547 shape)
          and iterative (explicit stack). Same O(V + E) time, same O(V) space.
          Keep whichever one you actually submitted on 12/03 as the primary and
          treat the other as the transfer rep.
          Ownership debt: cold solve from a blank file, weekend batch.
================================================================================

PROBLEM (paraphrased):
  There are n rooms numbered 0 to n-1. All are locked except room 0. Each room
  contains a list of keys, and each key opens one specific room. Starting in
  room 0, return whether you can get into every room.

CONSTRAINTS:
  - n === rooms.length
  - 2 <= n <= 1000
  - 0 <= rooms[i].length <= 1000
  - 1 <= rooms[i][j] < n
  - All the values of rooms[i] are unique
  - sum(rooms[i].length) <= 3000

--------------------------------------------------------------------------------
STEP 1: CONSTRAINTS (ritual)
  - 2 <= n <= 1000        -> PERMITS a full walk: at most 1,000 rooms to enter.
  - sum of all keys
    <= 3000               -> GIFTS the real size of the input. The total work is
                             1,000 rooms + 3,000 keys = about 4,000 steps. Tiny.
                             This is the number that tells me the input is an
                             adjacency LIST, not a matrix.
  - 1 <= rooms[i][j] < n  -> GIFTS safety: every key points at a real room, and
                             never at room 0. No bounds checking needed.
  - keys within a room
    are unique            -> GIFTS no duplicate work inside a single room's list.
  - depth <= n <= 1000    -> GIFTS recursion: the call stack can go at most 1,000
                             deep, well under the ~10,000 frame limit. Recursing
                             is safe here. At n = 100,000 it would not be, and
                             the helper would be rewritten with an explicit
                             stack array on the heap.

STEP 2: ONE PLAIN SENTENCE
  Return whether every room was reached starting from room 0. (Unit = one room
  reached -- the answer is a boolean, NOT a count.)

STEP 3: PATTERN CUE
  Graph reachability via DFS (Graphs - DFS), shape "one sweep from a fixed start."
  Phrase found: "return true if you can visit all the rooms."
  Each room is a node; each key in a room is an edge out of that room.

  Distinction vs 547 Number of Provinces: 547 counts how many separate groups
  exist, so it needs a roll call over every node AND a sweep. 841 only asks
  whether ONE group covers everything, so there is no roll call -- a single
  sweep from room 0, then one size comparison.

INTUITION
  The key realization is that I never need to count anything -- I just walk as
  far as the keys let me, record every room I land in, and then ask whether the
  record is as big as the building.

APPROACH
  1. Keep a set recording every room reached. Put room 0 in it to start, because
     room 0 is unlocked and counts as reached.
  2. Call the helper on room 0.
  3. The helper reads that room's key list. For each key pointing to a room not
     already in the set, mark that room and recurse into it.
  4. When the walk finishes, the set holds exactly the rooms reachable from 0.
  5. Return whether the set's size equals the number of rooms. If it is smaller,
     some room was never opened.

STEP 0 ROWS (trace of [[1,3],[3,0,1],[2],[0]], expected false)
  # | where             | room | keys    | action                   | set     | size
  1 | start             | -    | -       | room 0 is unlocked       | {0}     | 1
  2 | helper(0)         | 0    | [1,3]   | key 1 unseen -> enter    | {0,1}   | 2
  3 | helper(1)         | 1    | [3,0,1] | key 3 unseen -> enter    | {0,1,3} | 3
  4 | helper(3)         | 3    | [0]     | room 0 already in set    | {0,1,3} | 3
  5 | back in helper(1) | 1    | [3,0,1] | 0 and 1 both already in  | {0,1,3} | 3
  6 | back in helper(0) | 0    | [1,3]   | key 3 already in set     | {0,1,3} | 3
  7 | compare           | -    | -       | 3 !== 4                  | {0,1,3} | false

  Room 2's key sits inside room 2 itself, so nothing ever opens it.

  Extra cases:
  [[1],[2],[3],[]]       -> true   (a straight chain opens everything)
  [[],[1]]              -> false  (room 0 holds no keys at all)
  [[1,2],[],[]]          -> true   (room 0 holds every key directly)

COMPLEXITY (evidence first, then label)
  Time:  each room is ENTERED at most once, because it is added to the set
         immediately before the helper is called on it -- that is V entries.
         Each key is READ exactly once, when the helper scans the room holding
         it -- that is E reads. A room may be LOOKED AT several times (once per
         key pointing to it) but entered only once, and those looks are already
         counted as key reads. So V + E total -> O(V + E), where V = rooms.length
         and E = the total number of keys.
  Space: photo at the deepest moment: the set holds at most V rooms, and the
         call stack holds at most one frame per room in a single chain, so at
         most V frames -> O(V).

  Scale note: this scales with the edges that actually exist, not the edges that
  could exist. 1,000 rooms with 3,000 keys is about 4,000 steps. The same graph
  stored as a 1,000 x 1,000 adjacency matrix would be 1,000,000 reads -- 250x
  the work for the same answer. This is the lesson 547 could not teach, because
  LeetCode handed 547 a matrix and handed 841 a list.

TRAPS ON RECORD
  - Returning a count instead of a boolean. The answer is a comparison:
    set.size === rooms.length.
  - Forgetting to seed the set with room 0. Room 0 is reached by definition; if
    it is left out the final size is off by one and every answer is false.
  - Marking a room after recursing instead of before, which lets a cycle
    (room 1 holds a key to room 1) recurse forever.
  - Iterative version: marking on POP instead of on PUSH. If you mark when you
    pop, the same room can sit on the stack several times before it is ever
    marked. Mark on push, exactly like the recursive version marks before it
    recurses.
  - Iterative version: forgetting the ! on stack.pop(). TypeScript types pop()
    as number | undefined even though the while condition guarantees a value.
================================================================================
*/

// ---------------------------------------------------------------------------
// VERSION 1: RECURSIVE
// The call stack does the remembering for you. Shorter, easier to read.
// Depth is capped at V frames, so safe here (V <= 1000, limit ~10,000).
// ---------------------------------------------------------------------------

function canVisitAllRooms(rooms: number[][]): boolean {
  const set = new Set<number>();
  set.add(0);

  function helper(room: number) {
    for (const key of rooms[room]) {
      if (!set.has(key)) {
        set.add(key);
        helper(key);
      }
    }
  }

  helper(0);

  return set.size === rooms.length;
}

// ---------------------------------------------------------------------------
// VERSION 2: ITERATIVE
// You keep your own stack as an array, which lives on the heap instead of the
// call stack. Longer to write, but cannot blow up on a deep graph.
//
// The swap is mechanical:
//   recursive call   -> stack.push(room)
//   function returns -> stack.pop()
//   base case        -> while (stack.length > 0)
// ---------------------------------------------------------------------------

function canVisitAllRoomsIterative(rooms: number[][]): boolean {
  const set = new Set<number>();
  set.add(0);

  const stack: number[] = [0];

  while (stack.length > 0) {
    const room = stack.pop()!;

    for (const key of rooms[room]) {
      if (!set.has(key)) {
        set.add(key);
        stack.push(key);
      }
    }
  }

  return set.size === rooms.length;
}

// Quick checks -- both versions must agree on every case
const cases: number[][][] = [
  [[1], [2], [3], []],
  [[1, 3], [3, 0, 1], [2], [0]],
  [[], [1]],
  [[1, 2], [], []],
];

for (const c of cases) {
  const r = canVisitAllRooms(c);
  const i = canVisitAllRoomsIterative(c);
  console.log(
    `recursive ${r} | iterative ${i} | ${r === i ? 'AGREE' : 'MISMATCH'}`,
  );
}
