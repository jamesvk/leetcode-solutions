/*
 * ================================================================
 *  LC 450 — Delete Node in a BST
 *  Section: Binary Search Tree
 * ================================================================
 *  Date closed: 12/2/2026
 *  Status: GUIDED
 *    - Walked 12/1 with the coach, never submitted. Carried as debt.
 *    - Re-attempt 12/2 (6:02 pm – 6:21 pm): reached a complete,
 *      correctly structured solution unaided — all three delete
 *      cases, the successor hunt and the parent reassignment were
 *      his. One bug remained: the cleanup call passed `key` instead
 *      of `successor.val`.
 *    - One scaffold question given at 6:20 pm (no answer shown):
 *      "the value now exists twice in the tree — which of the two
 *      do you need to delete from root.right?" Fixed it himself in
 *      under a minute.
 *    - Compile error on submit was leftover LC700 code in the
 *      editor, not a defect in this solution. Green submit 6:22 pm.
 *    - NOT OWNED: solution was walked 12/1. COLD SOLVE from a blank
 *      file, queued to the weekend conversion batch.
 *    - Lines marked (coach-supplied) were written by the coach.
 *
 *  PROBLEM (paraphrased): Given the root of a BST and a key, delete
 *  the node holding that key and return the root of the still-valid
 *  BST.
 *
 *  CONSTRAINTS (raw):
 *    - The number of nodes in the tree is in the range [0, 10^4].
 *    - -10^5 <= Node.val <= 10^5
 *    - Each node has a unique value.
 *    - root is a valid binary search tree.
 *    - -10^5 <= key <= 10^5
 *    - Follow up: can you solve it in O(height of tree) time?
 * ----------------------------------------------------------------
 *  STEP 1: CONSTRAINTS (ritual)
 *    - [0, 10^4] nodes: WARNS the range starts at 0, so an empty
 *      tree is legal input and root can arrive null. That is the
 *      base case and it must be line one. (his)
 *      DOES NOT BAN O(n^2): (10^4)^2 = 10^8, which still runs.
 *      He read "no nested loops" out of this bound — the bound does
 *      not say that. The O(h) target comes from the follow-up line,
 *      not from the size. (coach-supplied, correction)
 *    - Each node has a unique value: GIFTS exactly one node to
 *      delete, so there is no "which duplicate" question. It also
 *      makes the cleanup call unambiguous — after the value is
 *      copied, it appears in the tree exactly twice. (coach-supplied)
 *    - root is a valid BST: PERMITS trusting the ordering on the way
 *      down, so the search commits to one side per level instead of
 *      scanning. "All the values to the left are smaller than all
 *      the values to the right" was his wording; the real promise is
 *      per node — for ANY node, its whole left subtree is smaller
 *      than it and its whole right subtree is larger. The global
 *      version is false. (coach-supplied, correction)
 *    - Follow up O(height): BANS touching every node. One branch per
 *      level. Balanced -> O(log n); skewed -> O(n). (his)
 *
 *  STEP 2: ONE PLAIN SENTENCE
 *    Return the root of the tree after the node holding the key has
 *    been removed and the remaining nodes rewired so the BST
 *    ordering still holds. (Unit = nodes.)
 *
 *  STEP 3: PATTERN CUE
 *    Pattern name: Binary Search Tree — recursive delete with parent
 *    reassignment.
 *    Phrase found in the statement: "delete the node ... and return
 *    the root of the BST" — being asked to return the ROOT, rather
 *    than a boolean or a value, is the tell that the caller has to
 *    reattach whatever comes back. (phrase coach-supplied)
 *
 *  INTUITION
 *    The key realization is that a recursive call can never reach
 *    back up to its parent, so the only way a node is ever unhooked
 *    is for the call to hand a replacement subtree upward and let
 *    the parent reassign it. (his: "we aren't passing the parent, we
 *    don't have that parent to say root.right = root.right.right" —
 *    reached unaided mid-explanation, reworded)
 *
 *  APPROACH
 *    1. If root is null the key is not here. Return null.
 *    2. Compare key to root.val to pick a side. Smaller means the
 *       key can only be in the left subtree, larger means only the
 *       right. Recurse into that side and assign the result straight
 *       back onto root.left or root.right — that assignment IS the
 *       rewiring.
 *    3. When the values match, this is the node to delete:
 *       a. No left child -> return root.right. Whatever it is,
 *          including null, it takes this node's slot in the parent.
 *       b. No right child -> return root.left. Same move, mirrored.
 *       c. Two children -> the node cannot simply be dropped: the
 *          parent has one slot and there are two subtrees to keep.
 *          Find the in-order successor — one step right, then left
 *          as far as it goes. Copy successor.val into root.val, then
 *          delete the successor from root.right.
 *    4. Return root so the caller reattaches it.
 *
 *  BUGS CAUGHT (traps — read before the cold solve)
 *    1. WRONG ARGUMENT ON THE CLEANUP CALL: wrote
 *       deleteNode(root.right, key). By that point root.val has been
 *       overwritten with the successor's value and `key` exists
 *       nowhere in the tree, so the call deletes nothing and the
 *       duplicate stays. Fix: pass successor.val.
 *    2. DOUBTING THE RETURN: he asked why the function returns at
 *       all, having written the correct version. Returning root is
 *       not optional — discard the result and the parent still
 *       points at the old node, so nothing is deleted.
 *    3. SPACE CALLED O(1): "only re-establishing connections so
 *       space is O(1)." Every unreturned recursive call is parked on
 *       the call stack, so space is O(h). O(1) requires an iterative
 *       version carrying an explicit parent pointer.
 *    4. STALE EDITOR: the first submit failed to compile on
 *       `searchBST` — leftover LC700 code below the function. Clear
 *       the editor before pasting.
 *
 *  ROWS
 *    Unit: nodes.
 *    Example 1: root = [5,3,6,2,4,null,7], key = 3
 *    call | at node | compare        | action
 *    1    | 5       | 5 > 3, go left | root.left = deleteNode(3)
 *    2    | 3       | match          | two children -> successor
 *         |         |                | right=4, no left child, so s=4
 *         |         |                | 3.val = 4; delete 4 from right
 *    3    | 4       | match          | left null -> return right (null)
 *         |         |                | so node(4).right slot = null
 *    unwind: node 3 is now node 4 with right = null; call 1 reattaches
 *    OUTPUT: [5,4,6,2,null,null,7] ✓
 *
 *    Example 2: root = [5,3,6,2,4,null,7], key = 0
 *    call | at node | compare        | action
 *    1    | 5       | 5 > 0, go left | root.left = deleteNode(3)
 *    2    | 3       | 3 > 0, go left | root.left = deleteNode(2)
 *    3    | 2       | 2 > 0, go left | root.left = deleteNode(null)
 *    4    | null    | base case      | return null
 *    unwind: every node reattaches what it already had
 *    OUTPUT: unchanged tree ✓
 *
 *  COMPLEXITY (evidence first, then label)
 *    Time — evidence (his, confirmed): the search walk commits to one
 *      child per level, so at most h nodes. Finding the successor
 *      walks down at most another h. Deleting the successor walks
 *      down at most h again. He worked this out himself as "it
 *      traverses the levels twice, so O(2 log n), which simplifies" —
 *      correct, and it is really bounded by 3h. Constants drop.
 *      Label: O(h). Balanced -> O(log n). Skewed -> O(n).
 *    Space — evidence (coach-supplied, correcting his O(1)): each
 *      level of the walk leaves a frame on the call stack that cannot
 *      return until the level below it returns, so at the deepest
 *      point h frames are live at once. No extra structure is
 *      allocated, but the stack is not free.
 *      Label: O(h). NOT O(1).
 *    SCALE NOTE (coach-supplied): the recursion depth is the tree
 *      height, so an unbalanced tree is both the slow case and the
 *      stack-overflow case. Production BSTs are kept balanced
 *      (AVL, red-black) precisely so h stays near log n; the
 *      rebalancing code uses this same return-and-reassign shape.
 * ================================================================
 */

function deleteNode(root: TreeNode | null, key: number): TreeNode | null {
  if (root === null) return null;

  if (root.val > key) {
    root.left = deleteNode(root.left, key);
  } else if (root.val < key) {
    root.right = deleteNode(root.right, key);
  } else {
    // One child or none: hand the other child up into this slot
    if (root.left === null) return root.right;
    if (root.right === null) return root.left;

    // Two children: in-order successor = leftmost node of right subtree
    let successor: TreeNode = root.right;
    while (successor.left) successor = successor.left;

    // Copy the value up, then delete the node it came from
    root.val = successor.val;
    root.right = deleteNode(root.right, successor.val);
  }

  return root;
}
