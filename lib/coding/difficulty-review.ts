/**
 * Challenges relabelled from Easy to Medium by the difficulty review of
 * 2 December 2026. The owner asked that Easy mean a genuinely junior task: one
 * obvious technique that a beginner solves in a few minutes. Every task below
 * needs more than that (the reason says what), so it reads Medium wherever its
 * label shows, whatever its tier or project position would say. Medium fits
 * every tier (`difficultyFitsTier`), so no tier changes and no Learn level
 * changes which tasks it issues.
 */
export const REVIEWED_MEDIUM: Readonly<Record<string, string>> = {
  // Algorithms
  "alg-two-sum": "One-pass hash map of complements plus a tie-break rule.",
  "alg-dsa-halving-steps": "Halving up to MAX_SAFE_INTEGER, O(log n), a 32-bit shift trap.",
  "alg-group-anagrams": "Sorted-letter keys grouped in a Map, with ordering rules.",
  "alg-easy2-letters-for-a-note": "A count map, then a second pass spending the counts.",
  "alg-dsa-reverse-in-place": "In-place two-pointer swap with a write budget.",
  "alg-first-unique-char": "A map of counts, then a second ordered scan.",
  "alg-dsa-dedupe-sorted": "Read and write pointers compacting the array in place.",
  "alg-easy2-happy-number": "Digit-square sums plus cycle detection.",
  "alg-dsa-palindrome": "Two pointers moving inward from both ends.",
  "alg-dsa-first-unique": "A counting pass, then a second pass in input order.",
  "alg-valid-palindrome": "Two pointers skipping non-alphanumerics, with case rules.",
  "alg-dsa-balanced-brackets": "Stack-based bracket matching.",
  "alg-easy2-common-prefix": "A nested scan across words with an early stop.",
  "alg-easy2-roman-numerals": "The subtractive rule needs a look-ahead comparison.",
  "alg-dsa-delete-first-match": "Linked-list unlink with a previous pointer and a head case.",
  "alg-merge-sorted": "Two-pointer merge with ties and leftovers.",
  "alg-dsa-recursive-list-sum": "Recursion with an exact call-count requirement.",
  "alg-easy2-second-largest": "Tracking two maxima in one pass, with ties.",
  "alg-missing-number": "The Gauss-sum or XOR trick, with the missing-n case.",
  "alg-easy2-best-trade": "Running minimum plus best profit.",
  "alg-dsa-selection-sort": "Nested-loop in-place sort with exact comparison counts.",
  "alg-dsa-insertion-sort": "In-place stable sort with exact counts and bounds.",
  "alg-dsa-tree-size-height": "Recursive tree traversal with the -1 height convention.",
  "alg-max-sum-subarray": "A sliding window plus validation of k.",
  "alg-easy2-first-broken-build": "Binary search with a safe midpoint and a check budget.",
  "alg-dsa-repair-level-order": "Breadth-first queue traversal of a tree.",
  "alg-easy2-middle-of-list": "The fast and slow pointer technique.",
  "alg-move-zeroes": "An in-place write pointer that keeps order.",
  "alg-valid-parentheses": "Stack matching of three bracket kinds.",
  "alg-easy2-median": "A numeric sort of a copy plus even and odd middles.",
  "alg-easy2-meetings-clash": "Sort by start, then a neighbour scan.",
  "alg-easy2-product-of-three": "Sort plus the two-negatives insight.",
  "alg-easy2-hand-out-snacks": "Two sorts plus a greedy two-pointer walk.",
  "alg-easy2-greatest-common-divisor": "Euclid's recursion.",
  "alg-easy2-fibonacci-memo": "Memoised recursion with cache rules.",
  "alg-easy2-binary-strings": "Recursive generation of every combination.",
  "alg-easy2-mirror-tree": "A recursive tree copy that swaps children.",
  "alg-easy2-path-sum": "Recursive tree traversal with a leaf-only rule.",
  "alg-path-pointers-1": "Two pointers on a sorted array.",
  "alg-path-pointers-2": "Slow and fast pointers compacting in place.",
  "alg-path-stacks-1": "Stack-based path normalisation with edge cases.",
  "alg-path-stacks-2": "Stack evaluation of RPN with operand order and truncation.",
};
