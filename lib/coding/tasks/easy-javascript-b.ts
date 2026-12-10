// The Easy band of the JavaScript track, second wave (#226).
//
// The first wave closed every JavaScript gap in the technique-coverage matrix,
// so this one works from the thinnest rows instead. Recursion, nested loops,
// for...in, flat and timers each sat at exactly three Easy challenges and get
// one or two more. Promises and async/await, which the Hard challenges lean
// on, get two each. The rest covers techniques the Coding home lists with no
// Easy JavaScript challenge, or with one: regular expressions, JSON, concat,
// join, forEach, sort, includes, indexOf, findIndex, every, destructuring
// defaults and spread into a call.
//
// Same rules as the first wave: one technique per challenge (two focus tags at
// most), ten minutes or less, and a starter that fails its own checks. The
// first focus tag names the documentation page that ends the hint ladder.
// Solutions live in `../solutions/easy-javascript-b.ts`, and `EASY_BAND` in
// `../catalog.ts` lists this file.
//
// Task bodies only: prompts, starters, visible tests, hints. No solutions.

import type { CodingTaskSource } from '../types';

export const EASY_JAVASCRIPT_B_TASKS: CodingTaskSource[] = [
  /* ── regular expressions ──────────────────────────────────────────── */
  {
    id: 'js-easy3-digits-only',
    track: 'javascript',
    topic: 'javascript',
    level: 2,
    tier: 1,
    focus: ['regex'],
    title: 'Keep only the digits',
    prompt: 'Write `digitsOnly(text)`, keeping only ASCII digits `0` through `9` in their original order. `digitsOnly("+420 777-123 456")` gives `"420777123456"`; all other characters, including other Unicode numerals, are removed. Empty text or text with no ASCII digits gives `""`. A regular expression is one useful approach. Target: O(n) time, where n is the number of JavaScript string positions.',
    starter: `const digitsOnly = text => {

};

// Scratch pad. Change this and press Run.
console.log(digitsOnly("+420 777-123 456"));
`,
    skeleton: `const digitsOnly = text => {
  return text.replace(/* a pattern for one non-digit, with the g flag */, "");
};`,
    hints: ['Think about matching the characters to remove, and whether replacing one match covers the whole phone number.'],
    approach: [
      'Write a pattern that matches a single non-digit: `/\\D/`.',
      'Add the `g` flag, so `replace` removes every match and not only the first.',
      'Replace each match with an empty string and return the result.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'digitsOnly("+420 777-123 456")', expected: '420777123456' },
      { call: 'digitsOnly("a1b2c3")', expected: '123' },
      { call: 'digitsOnly("2026")', expected: '2026', label: 'digits alone stay as they are' },
      { call: 'digitsOnly("no digits")', expected: '', label: 'no digits gives an empty string', edge: true },
      { call: 'digitsOnly("")', expected: '', label: 'empty text', edge: true },
    ],
  },
  {
    id: 'js-easy3-hex-colour',
    track: 'javascript',
    topic: 'javascript',
    level: 2,
    tier: 2,
    focus: ['regex'],
    title: 'Is it a hex color?',
    prompt: 'Write `isHexColour(text)`, returning a boolean for a string containing exactly `#` and six ASCII hexadecimal digits (`0–9`, `a–f` or `A–F`). Extra characters, whitespace and line breaks make it false. `"#1a2b3c"` is valid; `"#12345"` is not. A regular expression with `test` is one approach; CSS shorthand and other CSS color syntax are outside this exercise. Target: O(1) time: a valid candidate has exactly seven UTF-16 code units, so only that bounded number of positions needs inspection.',
    starter: `const isHexColour = text => {

};

// Scratch pad. Change this and press Run.
console.log(isHexColour("#1a2b3c"), isHexColour("#12345"));
`,
    skeleton: `const isHexColour = text => {
  const pattern = /* ^ and $ around a # and six hex characters, with the i flag */;
  return pattern.test(text);
};`,
    hints: ["Check the entire input, including whitespace at either end. Which character range and exact repetition count describe the six digits?"],
    approach: [
      'Build the character class for one hex digit: `[0-9a-f]`.',
      'Ask for exactly six of them with `{6}`, after a literal `#`.',
      'Anchor both ends with `^` and `$`, add the `i` flag, and return `pattern.test(text)`.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'isHexColour("#1a2b3c")', expected: true },
      { call: 'isHexColour("#FFFFFF")', expected: true, label: 'capitals count' },
      { call: 'isHexColour("#12345")', expected: false, label: 'five digits are too few', edge: true },
      { call: 'isHexColour("#12345g")', expected: false, label: 'g is not a hex digit', edge: true },
      { call: 'isHexColour("123456")', expected: false, label: 'the # is required', edge: true },
      { call: 'isHexColour("#1234567")', expected: false, label: 'a seventh digit is too many', edge: true },
      { call: 'isHexColour("")', expected: false, label: 'empty text', edge: true },
    ],
  },
  {
    id: 'js-easy3-find-hashtags',
    track: 'javascript',
    topic: 'javascript',
    level: 2,
    tier: 2,
    focus: ['regex'],
    title: 'Every hashtag in a post',
    prompt: 'Write `hashtags(text)`, returning an array of matches in their original order, including duplicates and original case. For this exercise, a match is `#` followed immediately by one or more ASCII characters from `A–Z`, `a–z`, `0–9` or `_`; it ends before any other character. Tags may touch or occur inside other text. `"#one#two"` gives `["#one", "#two"]`; `"#café"` gives `["#caf"]`. No matches, including empty text, gives `[]`. Target: O(n) time, where n is the number of UTF-16 code units in text.',
    starter: `const hashtags = text => {

};

// Scratch pad. Change this and press Run.
console.log(hashtags("Loving #javascript and #css"));
`,
    skeleton: `const hashtags = text => {
  const found = text.match(/* a # and then one or more word characters, every match */);
  return /* found, or [] when it is null */;
};`,
    hints: ["A tag ends as soon as its permitted character run ends. Remember to collect later tags as well as the first, and handle no match."],
    approach: [
      'Write the pattern `/#\\w+/g`: a literal `#`, then one or more word characters, every match.',
      'Call `text.match` with it.',
      'Return the result, or `[]` when it is `null`. `??` does that in one step.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'hashtags("Loving #javascript and #css today")', expected: ['#javascript', '#css'] },
      { call: 'hashtags("#one#two")', expected: ['#one', '#two'], label: 'tags can touch' },
      { call: 'hashtags("no tags here")', expected: [], label: 'no match gives an empty array', edge: true },
      { call: 'hashtags("a # b")', expected: [], label: 'a # on its own is not a tag', edge: true },
      { call: 'hashtags("#café #你好 #_")', expected: ['#caf', '#_'], label: 'the stated ASCII character set', edge: true },
    ],
  },

  /* ── split ────────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-read-query',
    track: 'javascript',
    topic: 'javascript',
    level: 2,
    tier: 2,
    focus: ['split', 'objects'],
    title: 'Read a query string',
    prompt: 'Write `parseQuery(query)`, parsing a simplified raw string into an object of own string-valued properties. Split on `&` and ignore empty segments. The first `=` in each segment separates key and value; keep later `=` in the value. Without `=`, the whole segment is the key with value `""`. Keys may be empty; repeated keys keep their last value, including `__proto__`. Empty input gives `{}`. Preserve percent escapes, `+`, spaces and `?` literally: this is not a complete URL parser. `"page=2&token=a=b"` gives `{ page: "2", token: "a=b" }`. Target: O(n) time, where n is the input length in UTF-16 code units, assuming ordinary property insertion costs.',
    starter: `const parseQuery = query => {

};

// Scratch pad. Change this and press Run.
console.log(parseQuery("page=2&sort=new"));
`,
    skeleton: `const parseQuery = query => {
  const entries = [];
  for (const pair of query.split("&")) {
    // ignore an empty segment
    // locate the first =, then extract the key and value
    // add the [key, value] pair to entries
  }
  return Object.fromEntries(entries);
};`,
    hints: ["Separate the first delimiter from the rest of the value. Creating properties from entries also avoids an inherited setter swallowing an ordinary-looking key."],
    approach: ["Split on & and skip empty segments. Locate the first = with indexOf.", "If no delimiter exists, pair the whole segment with an empty string. Otherwise slice the key before it and the value after it.", "Collect key/value entries and use Object.fromEntries. Repeated keys are overwritten, and __proto__ becomes an own data property."],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'parseQuery("page=2&sort=new")', expected: { page: '2', sort: 'new' } },
      { call: 'parseQuery("q=shark")', expected: { q: 'shark' } },
      { call: 'parseQuery("flag")', expected: { flag: '' }, label: 'a key with no = gets an empty string', edge: true },
      { call: 'parseQuery("a=1&a=2")', expected: { a: '2' }, label: 'the last value wins', edge: true },
      { call: 'parseQuery("")', expected: {}, label: 'an empty query', edge: true },
      { call: 'parseQuery("token=a=b")', expected: { token: 'a=b' }, label: 'keep later equals signs', edge: true },
    ],
  },

  /* ── concat and join ──────────────────────────────────────────────── */
  {
    id: 'js-easy3-add-to-playlist',
    track: 'javascript',
    topic: 'javascript',
    level: 4,
    tier: 1,
    focus: ['concat'],
    title: 'Add to a playlist',
    prompt: "Write `addSongs(playlist, songs)`, returning a new playlist with `songs` added at the end, using `concat`. `songs` can be an array of titles or a single title: `addSongs([\"Intro\"], [\"Wave\", \"Tide\"])` gives `[\"Intro\", \"Wave\", \"Tide\"]`, and `addSongs([\"Intro\"], \"Wave\")` gives `[\"Intro\", \"Wave\"]`. The original playlist is not changed. Both arrays are ordinary dense arrays of primitive string titles; empty titles and repeats are valid and keep their positions. Do not change either input; frozen arrays are valid. Return a fresh array even when nothing is added. Target: O(n) time, where n is the total number of titles in the playlist and songs (one for a single title); copying a title reference takes constant time.",
    starter: `const addSongs = (playlist, songs) => {

};

// Scratch pad. Change this and press Run.
console.log(addSongs(["Intro"], ["Wave", "Tide"]));
`,
    skeleton: `const addSongs = (playlist, songs) => {
  return /* a new array: playlist followed by songs */;
};`,
    hints: ['`concat` returns a new array and leaves the one you call it on alone. Give it an array and it adds that array’s items; give it a single value and it adds the value.'],
    approach: [
      'Call `concat` on the playlist, with `songs` as the argument.',
      'Return the result. It works for an array of titles and for a single title, so you need no `if`.',
      'Avoid `push`: it changes the original playlist, which the task forbids.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'addSongs(["Intro"], ["Wave", "Tide"])', expected: ['Intro', 'Wave', 'Tide'] },
      { call: 'addSongs(["Intro"], "Wave")', expected: ['Intro', 'Wave'], label: 'a single title' },
      { call: 'addSongs([], [])', expected: [], label: 'nothing to add to nothing', edge: true },
      { call: '(() => { const list = ["Intro"]; addSongs(list, ["Wave"]); return list; })()', expected: ['Intro'], label: 'the original playlist is unchanged', edge: true },
      { call: "addSongs([\"a\",\"a\",\"\"], [\"a\",\"\"])", expected: ["a", "a", "", "a", ""], label: "keep duplicates and empty titles", edge: true },
      { call: "(() => { const list=Object.freeze([\"a\"]), songs=Object.freeze([\"b\"]); const out=addSongs(list,songs); return Array.isArray(out)&&out!==list&&out!==songs&&out.join(\"|\")===\"a|b\"&&list[0]===\"a\"&&songs[0]===\"b\"; })()", expected: true, label: "frozen source arrays", edge: true },
      { call: "(() => { const songs=[\"b\",\"c\"]; addSongs([\"a\"],songs); return songs; })()", expected: ["b", "c"], label: "songs is unchanged", edge: true },
      { call: "(() => { const list=[],songs=[]; const out=addSongs(list,songs); return out!==list&&out!==songs&&out.length===0; })()", expected: true, label: "fresh empty playlist", edge: true },
    ],
  },
  {
    id: 'js-easy3-list-in-words',
    track: 'javascript',
    topic: 'javascript',
    level: 4,
    tier: 2,
    focus: ['join', 'slice'],
    title: 'A list in words',
    prompt: "Write `inWords(items)`, joining a list of words the way a sentence does: commas between the items, and `and` before the last one. Use `slice` and `join`. `inWords([\"tea\", \"coffee\", \"juice\"])` gives `\"tea, coffee and juice\"`, and `inWords([\"salt\", \"pepper\"])` gives `\"salt and pepper\"`. A single item comes back on its own, and an empty list gives an empty string. Leave `items` as it was. `items` is an ordinary dense array of primitive strings. Preserve each string exactly, including spaces, empty strings, punctuation and repetitions; do not filter, trim or parse it. Use no comma immediately before the final `and`. Frozen arrays are valid. Target: O(n) time, where n is the number of items plus their total UTF-16 length, assuming linear slice and join operations.",
    starter: `const inWords = items => {

};

// Scratch pad. Change this and press Run.
console.log(inWords(["tea", "coffee", "juice"]));
`,
    skeleton: `const inWords = items => {
  if (items.length < 2) return /* the single item, or "" */;
  const allButLast = /* every item except the last */;
  const last = items[items.length - 1];
  return /* allButLast joined with ", ", then " and ", then last */;
};`,
    hints: ["Separate the zero- and one-item cases from longer lists. For a longer list, join the prefix with comma-space and keep the last item for the final conjunction."],
    approach: [
      'Handle short lists first. With fewer than two items, `items.join("")` already gives `""` or the one item.',
      'Take every item but the last with `slice(0, -1)` and join them with `", "`.',
      'Add `" and "` and the last item.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'inWords(["tea", "coffee", "juice"])', expected: 'tea, coffee and juice' },
      { call: 'inWords(["salt", "pepper"])', expected: 'salt and pepper' },
      { call: 'inWords(["a", "b", "c", "d"])', expected: 'a, b, c and d' },
      { call: 'inWords(["water"])', expected: 'water', label: 'one item comes back on its own', edge: true },
      { call: 'inWords([])', expected: '', label: 'no items', edge: true },
      { call: "inWords([\"\",\"x\",\"\"])", expected: ", x and ", label: "preserve empty strings", edge: true },
      { call: "inWords([\"a, b\",\"c and d\",\" e \"])", expected: "a, b, c and d and  e ", label: "literal punctuation and spaces", edge: true },
      { call: "inWords(Object.freeze([\"a\",\"a\",\"a\"]))", expected: "a, a and a", label: "frozen repeated words", edge: true },
      { call: "inWords([\"\"])", expected: "", label: "one empty string", edge: true },
    ],
  },

  /* ── for...in ─────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-fill-defaults',
    track: 'javascript',
    topic: 'javascript',
    level: 5,
    tier: 1,
    focus: ['for-in', 'objects'],
    title: 'Fill in the defaults',
    prompt: "Write `withDefaults(settings, defaults)`, returning a fresh shallow dictionary of own enumerable string properties. Keep every such setting; copy a default only when settings has no own enumerable key with that name. Loop over defaults with `for...in`, ignoring inherited keys. `withDefaults({ theme: \"dark\" }, { theme: \"light\", size: 12 })` gives `{ theme: \"dark\", size: 12 }`. Existing false, 0, empty string, null and undefined values are all kept. Inputs are ordinary data objects with string keys and data values, without getters or proxies; inherited and non-enumerable keys are ignored, and null-prototype or frozen objects are valid. Keep original value references and do not change either input or nested values. All string names, including `__proto__` and `toString`, must work as own data keys; the result may have a null prototype. Target: O(n) time, where n counts property names and prototype objects inspected across both inputs; assume bounded-length names and average constant-time dictionary operations.",
    starter: `const withDefaults = (settings, defaults) => {

};

// Scratch pad. Change this and press Run.
console.log(withDefaults({ theme: "dark" }, { theme: "light", size: 12 }));
`,
    skeleton: "const withDefaults = (settings, defaults) => {\n  const result = Object.create(null);\n  // copy own enumerable settings\n  for (const key in defaults) {\n    // copy each own default only if result has no own key with that name\n  }\n  return result;\n};",
    hints: ["A missing key differs from a key whose value is undefined or false. Check ownership instead of truthiness or the in operator; a dictionary without a prototype also handles names such as __proto__."],
    approach: ["Create a null-prototype dictionary, then copy own enumerable string settings with their original value references.", "Visit defaults with for...in and ignore inherited keys with Object.hasOwn.", "Copy a default only if the result has no own key with that name. This preserves an explicitly stored undefined value and avoids inherited names blocking defaults. Return the new dictionary."],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'withDefaults({ theme: "dark" }, { theme: "light", size: 12 })', expected: { theme: 'dark', size: 12 } },
      { call: 'withDefaults({}, { a: 1, b: 2 })', expected: { a: 1, b: 2 }, label: 'no settings takes every default' },
      { call: 'withDefaults({ sound: false, volume: 0 }, { sound: true, volume: 5 })', expected: { sound: false, volume: 0 }, label: 'false and 0 are kept', edge: true },
      { call: 'withDefaults({ extra: "x" }, {})', expected: { extra: 'x' }, label: 'a setting with no default stays', edge: true },
      { call: '(() => { const settings = { a: 1 }; withDefaults(settings, { b: 2 }); return settings; })()', expected: { a: 1 }, label: 'settings is not changed', edge: true },
      { call: "(() => { const out=withDefaults({a:undefined,b:null,c:\"\"},{a:1,b:2,c:3});return Object.hasOwn(out,\"a\")&&out.a===undefined&&out.b===null&&out.c===\"\"; })()", expected: true, label: "own undefined null and empty settings remain", edge: true },
      { call: "(() => { const out=withDefaults({},JSON.parse(\"{\\\"__proto__\\\":7,\\\"constructor\\\":8,\\\"toString\\\":9}\"));return Object.hasOwn(out,\"__proto__\")&&out.__proto__===7&&Object.hasOwn(out,\"constructor\")&&out.constructor===8&&Object.hasOwn(out,\"toString\")&&out.toString===9; })()", expected: true, label: "default names cannot be blocked by Object.prototype", edge: true },
      { call: "(() => { const s=Object.create({inherited:1}),d=Object.create({inheritedDefault:2});s.a=3;d.b=4;Object.defineProperty(s,\"hidden\",{value:5});Object.defineProperty(d,\"secret\",{value:6});return withDefaults(s,d); })()", expected: {"a": 3, "b": 4}, label: "only own enumerable input keys", edge: true },
      { call: "(() => { const item={id:1};const s=Object.freeze(Object.assign(Object.create(null),{a:item})),d=Object.freeze({b:item,a:0});const out=withDefaults(s,d);return out!==s&&out!==d&&out.a===item&&out.b===item&&item.id===1; })()", expected: true, label: "shallow identity and frozen inputs", edge: true },
      { call: "(() => { const s={},d={};const out=withDefaults(s,d);return out!==s&&out!==d&&Object.keys(out).length===0; })()", expected: true, label: "fresh empty dictionary", edge: true },
    ],
  },
  {
    id: 'js-easy3-count-types',
    track: 'javascript',
    topic: 'javascript',
    level: 5,
    tier: 2,
    focus: ['for-in', 'objects'],
    title: 'Count values by type',
    prompt: "Write `countTypes(object)`, returning an object that counts the values of `object` by what `typeof` says about them, visiting the keys with `for…in`. `countTypes({ a: 1, b: \"x\", c: 2 })` gives `{ number: 2, string: 1 }`. `typeof` answers `\"object\"` for arrays and for `null` too, so they count there. An empty object gives `{}`. Deliberately include inherited enumerable string keys, as for...in does, with nearer properties shadowing the same inherited name. Exclude non-enumerable and symbol-keyed properties. Count exactly the eight JavaScript typeof labels; symbol-valued and bigint-valued properties count as symbol and bigint, and NaN counts as number. Inputs are ordinary data objects without getters or proxies, including frozen or null-prototype objects. Do not change input values or prototypes. Target: O(n) time, where n counts property names and prototype objects inspected, assuming constant-time typeof, indexing and count updates.",
    starter: `const countTypes = object => {

};

// Scratch pad. Change this and press Run.
console.log(countTypes({ a: 1, b: "x", c: 2 }));
`,
    skeleton: `const countTypes = object => {
  const counts = {};

  for (const key in object) {
    const type = /* what typeof says about object[key] */;
    // add one to counts[type], starting from 0 the first time
  }

  return counts;
};`,
    hints: ["Use typeof for the group name, even for null and arrays. When you see a group for the first time its count is missing; decide how to turn that missing count into the first occurrence."],
    approach: ["Create an empty object for counts. A typeof label is always one of eight fixed strings.", "Visit enumerable string keys with for...in, including inherited keys in this exercise. Read typeof object[key] without JSON conversion or custom null/array labels.", "Increment the matching group from zero and return the counts. If an application needs own properties only, add an ownership check; that would change this task."],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'countTypes({ a: 1, b: "x", c: 2 })', expected: { number: 2, string: 1 } },
      { call: 'countTypes({ ok: true, list: [1, 2], none: null })', expected: { boolean: 1, object: 2 }, label: 'arrays and null count as "object"' },
      { call: 'countTypes({ f: () => 1, g: "x" })', expected: { function: 1, string: 1 } },
      { call: 'countTypes({ u: undefined })', expected: { undefined: 1 }, label: 'undefined is its own type', edge: true },
      { call: 'countTypes({})', expected: {}, label: 'an empty object', edge: true },
      { call: "(() => {const o=Object.create({x:true,z:\"s\"});o.x=0;o.a=null;return countTypes(o);})()", expected: {"number": 1, "object": 1, "string": 1}, label: "inherited values and own shadowing", edge: true },
      { call: "countTypes({a:Symbol(\"x\"),b:1n,c:NaN,d:()=>0,e:undefined,f:false,g:\"\",h:null})", expected: {"symbol": 1, "bigint": 1, "number": 1, "function": 1, "undefined": 1, "boolean": 1, "string": 1, "object": 1}, label: "all eight typeof labels", edge: true },
      { call: "(() => {const o=Object.assign(Object.create(null),{a:1});Object.defineProperty(o,\"hidden\",{value:true});o[Symbol(\"s\")]=true;return countTypes(Object.freeze(o));})()", expected: {"number": 1}, label: "frozen null-prototype input excludes hidden and symbol keys", edge: true },
      { call: "(() => {const o={a:1};countTypes(o);return o.a===1&&Object.keys(o).length===1;})()", expected: true, label: "do not alter values", edge: true },
    ],
  },

  /* ── nested loops ─────────────────────────────────────────────────── */
  {
    id: 'js-easy3-column-totals',
    track: 'javascript',
    topic: 'javascript',
    level: 6,
    tier: 1,
    focus: ['nested-loops'],
    title: 'Column totals',
    prompt: "A grid is an array of rows, and every row holds the same number of numbers. Write `columnTotals(grid)`, returning the total of each column, left to right. Use a loop over the columns with a loop over the rows inside it. `columnTotals([[1, 2], [3, 4]])` gives `[4, 6]`. An empty grid gives `[]`. The grid and rows are ordinary dense arrays, with 0 to 100 rows and 0 to 100 columns. All entries are integers between -1000000 and 1000000, so sums remain exact Numbers. Empty rows, such as [[], []], give []. Return a fresh array even for a single row; do not change the grid or rows, and accept frozen input. Target: O(n²) time, where n is the larger of the row and column counts: the nested traversal visits r * c cells, at most n²; indexing and integer addition take constant time.",
    starter: `const columnTotals = grid => {

};

// Scratch pad. Change this and press Run.
console.log(columnTotals([[1, 2], [3, 4]]));
`,
    skeleton: `const columnTotals = grid => {
  const totals = [];
  if (grid.length === 0) return totals;

  for (let column = 0; column < grid[0].length; column++) {
    let sum = 0;
    for (/* every row index */) {
      // add the number at this row and column
    }
    totals.push(sum);
  }

  return totals;
};`,
    hints: ['The number of columns is the length of any row, so read it from `grid[0]`. The outer loop picks a column and the inner loop walks down it with `grid[row][column]`.'],
    approach: [
      "For r rows and c columns the loop visits r * c entries. This is at most n² when n is the larger dimension, not evidence that every pair of nested loops is quadratic in total input cells.",
      'Return `[]` for an empty grid, since it has no first row to count columns from.',
      'Loop over the column indexes, from 0 up to the length of the first row.',
      'For each column, loop over every row and add `grid[row][column]` to a sum. Push the sum when the inner loop ends.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'columnTotals([[1, 2], [3, 4]])', expected: [4, 6] },
      { call: 'columnTotals([[5], [6], [7]])', expected: [18], label: 'one column' },
      { call: 'columnTotals([[1, 2, 3]])', expected: [1, 2, 3], label: 'one row', edge: true },
      { call: 'columnTotals([[-1, 1], [1, -1]])', expected: [0, 0], label: 'negative numbers', edge: true },
      { call: 'columnTotals([])', expected: [], label: 'an empty grid', edge: true },
      { call: "columnTotals([[],[]])", expected: [], label: "zero columns", edge: true },
      { call: "(() => {const row=Object.freeze([2,-3,4]);const grid=Object.freeze([row]);const out=columnTotals(grid);return out!==row&&out!==grid&&out.length===3&&out[0]===2&&out[1]===-3&&out[2]===4;})()", expected: true, label: "fresh single-row result and frozen input", edge: true },
      { call: "(() => {const row=[3,1,2],grid=[row];columnTotals(grid);return grid[0]===row&&row[0]===3&&row[1]===1&&row[2]===2;})()", expected: true, label: "preserve single-row identity and order", edge: true },
      { call: "columnTotals([[1,2,3],[4,5,6]])", expected: [5, 7, 9], label: "rectangular grid", edge: true },
      { call: "(() => {const out=columnTotals(Array.from({length:100},()=>[1000000,-1000000]));return out.length===2&&out[0]===100000000&&out[1]===-100000000;})()", expected: true, label: "bounded exact sums", edge: true },
    ],
  },
  {
    id: 'js-easy3-every-combination',
    track: 'javascript',
    topic: 'javascript',
    level: 6,
    tier: 1,
    focus: ['nested-loops'],
    title: 'Every size in every colour',
    prompt: "Write `combinations(sizes, colours)`, returning one label for every size paired with every colour, written as `\"size colour\"`. Loop over the sizes, and inside that loop, over the colours. `combinations([\"S\", \"M\"], [\"red\", \"blue\"])` gives `[\"S red\", \"S blue\", \"M red\", \"M blue\"]`. When either list is empty there are no combinations. Both inputs are ordinary dense arrays of at most 100 primitive strings each, with each string at most 128 UTF-16 code units. Empty strings, spaces and duplicates are valid: preserve them exactly and insert one extra space between the two strings. Keep size-first order and return a fresh array. Do not change either input; frozen arrays are valid. Target: O(n²) time, where n is the larger input length; there are sizes.length * colours.length labels, at most n², and the bounded label lengths make construction constant work per pair.",
    starter: `const combinations = (sizes, colours) => {

};

// Scratch pad. Change this and press Run.
console.log(combinations(["S", "M"], ["red", "blue"]));
`,
    skeleton: `const combinations = (sizes, colours) => {
  const labels = [];

  for (const size of sizes) {
    for (/* every colour */) {
      // push the label for this size and colour
    }
  }

  return labels;
};`,
    hints: ['The inner loop runs all the way through on every turn of the outer loop, so each size meets every colour before the next size starts.'],
    approach: [
      "The exact pair count is the product of the two lengths. Using n for the larger length gives the O(n²) upper bound even when the lists have different sizes.",
      'Start an empty array for the labels.',
      'Loop over the sizes, and inside that loop, loop over the colours.',
      'In the inner loop, push `size + " " + colour`. With an empty list one of the loops never runs its body, so the result stays empty.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'combinations(["S", "M"], ["red", "blue"])', expected: ['S red', 'S blue', 'M red', 'M blue'] },
      { call: 'combinations(["L"], ["black"])', expected: ['L black'] },
      { call: 'combinations(["S", "M", "L"], ["grey"])', expected: ['S grey', 'M grey', 'L grey'] },
      { call: 'combinations([], ["red"])', expected: [], label: 'no sizes', edge: true },
      { call: 'combinations(["S"], [])', expected: [], label: 'no colours', edge: true },
      { call: "combinations([\"S\",\"S\"],[\"red\",\"red\"])", expected: ["S red", "S red", "S red", "S red"], label: "duplicate pairs remain", edge: true },
      { call: "combinations([\"\",\" S \"],[\"\",\" blue \"])", expected: [" ", "  blue ", " S  ", " S   blue "], label: "preserve empty strings and spaces", edge: true },
      { call: "(() => {const s=[\"M\",\"S\"],c=[\"red\",\"blue\"];const out=combinations(s,c);return out.length===4&&s[0]===\"M\"&&s[1]===\"S\"&&c[0]===\"red\"&&c[1]===\"blue\";})()", expected: true, label: "do not mutate either input", edge: true },
      { call: "combinations(Object.freeze([\"M\"]),Object.freeze([\"black\",\"white\"]))", expected: ["M black", "M white"], label: "frozen inputs", edge: true },
      { call: "(() => {const s=[],c=[];const out=combinations(s,c);return out!==s&&out!==c&&out.length===0;})()", expected: true, label: "fresh empty result", edge: true },
    ],
  },

  /* ── flat ─────────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-pick-list',
    track: 'javascript',
    topic: 'javascript',
    level: 6,
    tier: 2,
    focus: ['flat'],
    title: 'One line per item picked',
    prompt: "An order is an array of `{ name, qty }` items. Write `pickList(order)`, returning one entry for each thing to pick from the shelf: `qty` copies of each name, in order. Use `flatMap`, which maps every item to an array and then flattens those arrays by one level. `pickList([{ name: \"apple\", qty: 2 }, { name: \"pear\", qty: 1 }])` gives `[\"apple\", \"apple\", \"pear\"]`. An item with a `qty` of 0 adds nothing. The order is an ordinary dense array of data objects with own primitive string names and integer quantities from 0 through 10000. The order has at most 10000 items, and its total quantity is at most 10000. Keep literal names, including empty strings, spaces and repeats. Do not change the order, quantities, names or other values; frozen input is valid. Always return a fresh array. Target: O(n) time, where n is the number of order records plus the sum of their quantities; copying a name reference takes constant time.",
    starter: `const pickList = order => {

};

// Scratch pad. Change this and press Run.
console.log(pickList([{ name: "apple", qty: 2 }, { name: "pear", qty: 1 }]));
`,
    skeleton: `const pickList = order => {
  return order.flatMap(item => {
    // return an array holding item.qty copies of item.name
  });
};`,
    hints: ["Think of each order record as producing its own small list, including no entries for a zero quantity. flatMap joins those per-record lists without merging repeated names."],
    approach: [
      'Call `flatMap` on the order.',
      'For each item, return an array of `item.qty` copies of `item.name`, for example `Array(item.qty).fill(item.name)`.',
      '`flatMap` joins those arrays end to end. A quantity of 0 gives an empty array, which adds nothing.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'pickList([{ name: "apple", qty: 2 }, { name: "pear", qty: 1 }])', expected: ['apple', 'apple', 'pear'] },
      { call: 'pickList([{ name: "nail", qty: 3 }])', expected: ['nail', 'nail', 'nail'] },
      { call: 'pickList([{ name: "sold out", qty: 0 }, { name: "tape", qty: 1 }])', expected: ['tape'], label: 'a quantity of 0 adds nothing', edge: true },
      { call: 'pickList([])', expected: [], label: 'an empty order', edge: true },
      { call: "pickList([{name:\"\",qty:2},{name:\" x \",qty:1},{name:\"\",qty:1}])", expected: ["", "", " x ", ""], label: "literal empty names and repeated records", edge: true },
      { call: "pickList(Object.freeze([Object.freeze({name:\"x\",qty:0}),Object.freeze({name:\"y\",qty:2})]))", expected: ["y", "y"], label: "frozen records", edge: true },
      { call: "(() => {const item={name:\"x\",qty:0,extra:1},order=[item];pickList(order);return order[0]===item&&item.name===\"x\"&&item.qty===0&&item.extra===1;})()", expected: true, label: "zero-quantity source records stay unchanged", edge: true },
      { call: "(() => {const order=[];const first=pickList(order),second=pickList(order);return first!==order&&first!==second&&first.length===0&&second.length===0;})()", expected: true, label: "fresh empty lists", edge: true },
      { call: "(() => {const out=pickList([{name:\"x\",qty:10000}]);return out.length===10000&&out.every(name=>name===\"x\");})()", expected: true, label: "bounded output-size work", edge: true },
    ],
  },

  /* ── forEach ──────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-discount-in-place',
    track: 'javascript',
    topic: 'javascript',
    level: 6,
    tier: 1,
    focus: ['forEach', 'objects'],
    title: 'Discount every item',
    prompt: "Each item is `{ name, price }`, with the price in cents. Write `applyDiscount(items, percent)`, which lowers every item’s price by `percent` per cent in place, using `forEach`, and returns nothing. Round each new price to a whole number of cents with `Math.round`. After `applyDiscount(items, 10)`, an item priced 200 costs 180. A discount of 0 leaves every price as it was. `percent` is an integer from 0 through 100. `items` is an ordinary dense array of distinct mutable data objects with own writable integer prices from 0 through 1000000 cents; each also has a string name and may have other properties. Preserve array order and the same item objects, names and other values; only their prices change. The outer array may be frozen because its entries need no replacement. Calculate each price as Math.round(oldPrice * (100 - percent) / 100), multiplying before dividing; this bounded integer product avoids half-cent errors from an approximate precomputed factor. Target: O(n) time, where n is the number of items and bounded price arithmetic takes constant time.",
    starter: `const applyDiscount = (items, percent) => {

};

// Scratch pad. Change this and press Run.
const basket = [{ name: "tea", price: 200 }];
applyDiscount(basket, 10);
console.log(basket);
`,
    skeleton: `const applyDiscount = (items, percent) => {
  items.forEach(item => {
    // replace item.price with the rounded, discounted price
  });
};`,
    hints: ['`forEach` calls your function once per item and returns `undefined`, so it suits work that changes things rather than work that builds a new array. Assign to `item.price` inside the callback.'],
    approach: [
      "Keep the multiplication before division. Rewriting the formula as price * (1 - percent / 100) can land just below a half-cent boundary in binary floating point and round to the wrong cent.",
      'Call `forEach` on the items.',
      'In the callback, work out `item.price * (100 - percent) / 100`, round it with `Math.round`, and assign it back to `item.price`.',
      'Return nothing. The caller already holds the items and sees the new prices.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: '(() => { const items = [{ name: "tea", price: 200 }, { name: "cake", price: 350 }]; applyDiscount(items, 10); return items; })()', expected: [{ name: 'tea', price: 180 }, { name: 'cake', price: 315 }] },
      { call: '(() => { const items = [{ name: "mug", price: 99 }]; applyDiscount(items, 50); return items[0].price; })()', expected: 50, label: 'prices round to whole cents' },
      { call: '(() => { const items = [{ name: "pen", price: 120 }]; applyDiscount(items, 0); return items; })()', expected: [{ name: 'pen', price: 120 }], label: 'no discount', edge: true },
      { call: 'applyDiscount([{ name: "cup", price: 100 }], 20)', expected: undefined, label: 'it returns nothing', edge: true },
      { call: '(() => { const items = []; applyDiscount(items, 30); return items; })()', expected: [], label: 'an empty list', edge: true },
      { call: "(() => {const items=[{name:\"half\",price:5},{name:\"quarter\",price:25}];applyDiscount(items,90);return items.map(i=>i.price);})()", expected: [1, 3], label: "half-cent arithmetic at ninety percent", edge: true },
      { call: "(() => {const items=[{name:\"half\",price:25}];applyDiscount(items,42);return items[0].price;})()", expected: 15, label: "multiply before dividing at a half cent", edge: true },
      { call: "(() => {const metadata={id:1},item={name:\"tea\",price:100,metadata},items=Object.freeze([item]);const returned=applyDiscount(items,25);return returned===undefined&&items[0]===item&&item.name===\"tea\"&&item.price===75&&item.metadata===metadata&&metadata.id===1;})()", expected: true, label: "preserve item references and other fields in a frozen array", edge: true },
      { call: "(() => {const item={name:\"zero\",price:1000000};applyDiscount([item],100);return item.price;})()", expected: 0, label: "full discount at the price bound", edge: true },
    ],
  },

  /* ── sort ─────────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-newest-first',
    track: 'javascript',
    topic: 'javascript',
    level: 6,
    tier: 2,
    focus: ['sort'],
    title: 'Newest first',
    prompt: "Each post is `{ title, date }`, where `date` is text such as `\"2026-09-01\"`. Dates written this way sort correctly as text. Write `newestFirst(posts)`, returning a new array with the latest date first, using `sort` with a compare function. Posts with the same date keep their original order, and `posts` itself is not changed. Every date is a valid Gregorian calendar date in exactly ten-character YYYY-MM-DD form, with a four-digit year from 0001 through 9999 and zero-padded month/day; there are no times or offsets to parse. Posts are ordinary data objects in a dense array. Keep the original post and nested-value references, including repeated references; only the outer order changes. Do not modify any input, and accept frozen arrays/posts. Return a fresh array even when empty or already sorted. Target: O(n log n) time in the comparison-sort model, where n is the post count and fixed-length date comparison is constant-time; assume the chosen sort implementation meets that comparison bound.",
    starter: `const newestFirst = posts => {

};

// Scratch pad. Change this and press Run.
console.log(newestFirst([{ title: "A", date: "2026-01-05" }, { title: "B", date: "2026-03-01" }]));
`,
    skeleton: `const newestFirst = posts => {
  return [...posts].sort((a, b) => {
    // negative when a is newer, positive when b is newer, 0 for the same date
  });
};`,
    hints: ['A compare function returns a negative number to put `a` first, a positive number to put `b` first, and 0 to leave the two in their order. Compare `a.date` and `b.date` with `<` and `>`.'],
    approach: [
      'Copy the array with `[...posts]` before sorting, because `sort` changes the array it is called on.',
      'Return a negative number when `a.date` is later than `b.date`, and a positive number when it is earlier.',
      'Return 0 for equal dates. `sort` is stable, so those posts stay in their original order.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'newestFirst([{ title: "a", date: "2026-01-05" }, { title: "b", date: "2026-03-01" }, { title: "c", date: "2025-12-31" }]).map(post => post.title)', expected: ['b', 'a', 'c'] },
      { call: 'newestFirst([{ title: "old", date: "2024-06-01" }, { title: "new", date: "2025-06-01" }]).map(post => post.title)', expected: ['new', 'old'] },
      { call: 'newestFirst([{ title: "x", date: "2026-05-01" }, { title: "y", date: "2026-05-01" }, { title: "z", date: "2026-06-01" }]).map(post => post.title)', expected: ['z', 'x', 'y'], label: 'posts on the same date keep their order', edge: true },
      { call: 'newestFirst([])', expected: [], label: 'no posts', edge: true },
      { call: '(() => { const posts = [{ title: "old", date: "2020-01-01" }, { title: "new", date: "2021-01-01" }]; newestFirst(posts); return posts.map(post => post.title); })()', expected: ['old', 'new'], label: 'the input keeps its order', edge: true },
      { call: "(() => {const meta={id:1},early=Object.freeze({title:\"old\",date:\"0001-01-01\",meta}),late=Object.freeze({title:\"new\",date:\"9999-12-31\",meta}),posts=Object.freeze([early,late,late]);const out=newestFirst(posts);return out!==posts&&out.length===3&&out[0]===late&&out[1]===late&&out[2]===early&&out[0].meta===meta&&meta.id===1;})()", expected: true, label: "date bounds frozen posts and repeated identities", edge: true },
      { call: "(() => {const posts=[];const first=newestFirst(posts),second=newestFirst(posts);return first!==posts&&first!==second&&first.length===0&&second.length===0;})()", expected: true, label: "fresh empty results", edge: true },
      { call: "newestFirst([{title:\"leap\",date:\"2024-02-29\"},{title:\"march\",date:\"2024-03-01\"}]).map(p=>p.title)", expected: ["march", "leap"], label: "calendar boundary in fixed-width dates", edge: true },
    ],
  },

  /* ── includes, indexOf, findIndex, every ──────────────────────────── */
  {
    id: 'js-easy3-hide-banned',
    track: 'javascript',
    topic: 'javascript',
    level: 7,
    tier: 1,
    focus: ['includes', 'map'],
    title: 'Hide the banned words',
    prompt: "Write `hideBanned(words, banned)`, returning a new array where every word that appears in `banned` is replaced by `\"***\"`. Check each word with `includes` inside `map`. `hideBanned([\"you\", \"are\", \"silly\"], [\"silly\"])` gives `[\"you\", \"are\", \"***\"]`. The match is exact, so `\"Silly\"` is not the same word as `\"silly\"`. Both inputs are ordinary dense arrays of primitive strings, each string at most 128 UTF-16 units. Empty strings, spaces, punctuation and duplicates are literal data; do not treat banned entries as regular expressions or normalize spelling. Keep every word position and return a fresh array even when no words are banned. Do not change either input; frozen arrays are valid. Target: O(n²) time for the includes-in-map approach, where n is the larger array length and bounded string comparison is constant-time; the membership scans can take words.length * banned.length comparisons. A Set-based solution can use less expected work and also meets this goal.",
    starter: `const hideBanned = (words, banned) => {

};

// Scratch pad. Change this and press Run.
console.log(hideBanned(["you", "are", "silly"], ["silly"]));
`,
    skeleton: `const hideBanned = (words, banned) => {
  return words.map(word => /* "***" when banned includes word, otherwise word */);
};`,
    hints: ["The result needs one entry for every original word. Decide whether the entire string is a banned member, then choose the marker or the original string without changing either source list."],
    approach: [
      'Map over the words, because the result has one entry per word.',
      'For each word, ask `banned.includes(word)`.',
      'Return `"***"` when it is banned and the word itself otherwise.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'hideBanned(["you", "are", "silly"], ["silly"])', expected: ['you', 'are', '***'] },
      { call: 'hideBanned(["bad", "good", "worse"], ["bad", "worse"])', expected: ['***', 'good', '***'] },
      { call: 'hideBanned(["hello"], [])', expected: ['hello'], label: 'nothing banned', edge: true },
      { call: 'hideBanned(["Silly", "silly"], ["silly"])', expected: ['Silly', '***'], label: 'the match is exact', edge: true },
      { call: 'hideBanned([], ["x"])', expected: [], label: 'no words', edge: true },
      { call: "hideBanned([\"a.*\",\"ax\",\"a\",\"\", \"é\",\"e\\u0301\"],[\"a.*\",\"\", \"é\"])", expected: ["***", "ax", "a", "***", "***", "é"], label: "literal punctuation empty strings and exact Unicode spelling", edge: true },
      { call: "hideBanned(Object.freeze([\"z\",\"ok\",\"z\"]),Object.freeze([\"z\",\"a\",\".\"]))", expected: ["***", "ok", "***"], label: "frozen inputs and repeated matches", edge: true },
      { call: "(() => {const words=[\"x\"],banned=[];const out=hideBanned(words,banned);return out!==words&&out.length===1&&out[0]===\"x\";})()", expected: true, label: "fresh result when nothing is banned", edge: true },
      { call: "(() => {const banned=[\"z\",\"a\"],words=[\"z\"];hideBanned(words,banned);return banned[0]===\"z\"&&banned[1]===\"a\"&&words[0]===\"z\";})()", expected: true, label: "preserve both inputs", edge: true },
      { call: "(() => {const words=[],banned=[];const out=hideBanned(words,banned);return out!==words&&out!==banned&&out.length===0;})()", expected: true, label: "fresh empty result", edge: true },
    ],
  },
  {
    id: 'js-easy3-positions-of',
    track: 'javascript',
    topic: 'javascript',
    level: 7,
    tier: 2,
    focus: ['indexOf', 'while'],
    title: 'Every position of a value',
    prompt: "Write `positionsOf(list, value)`, returning every index where `value` appears, in order. Use `indexOf` with its second argument, the index to start searching from, inside a `while` loop. `positionsOf([\"a\", \"b\", \"a\", \"c\", \"a\"], \"a\")` gives `[0, 2, 4]`. No match gives `[]`. Like `indexOf`, it compares strictly, so `\"1\"` is not `1`. Inputs are an ordinary dense array of data values and any query value. Strict equality means NaN never matches, 0 and -0 both match, and objects match only by reference. Do not change the input or nested values; frozen arrays are valid. Return a fresh positions array on every call, including empty input and no match. Target: O(n) time, where n is the input length and equality is treated as constant-time: each new indexOf starts after the previous match, so the searches scan disjoint successive portions rather than restarting at zero.",
    starter: `const positionsOf = (list, value) => {

};

// Scratch pad. Change this and press Run.
console.log(positionsOf(["a", "b", "a", "c", "a"], "a"));
`,
    skeleton: `const positionsOf = (list, value) => {
  const positions = [];
  let index = list.indexOf(value);

  while (/* a match was found */) {
    positions.push(index);
    index = /* search again, starting just after this match */;
  }

  return positions;
};`,
    hints: ['`list.indexOf(value, start)` begins looking at `start` and gives -1 when there is no match from there on. Start each new search one place after the last match.'],
    approach: [
      'Find the first match with `list.indexOf(value)`.',
      'While the index is not -1, push it and search again from `index + 1`.',
      'When `indexOf` gives -1 there are no more matches, so return the positions.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'positionsOf(["a", "b", "a", "c", "a"], "a")', expected: [0, 2, 4] },
      { call: 'positionsOf([7, 7, 7], 7)', expected: [0, 1, 2], label: 'matches side by side' },
      { call: 'positionsOf([1, 2, 3], 4)', expected: [], label: 'no match', edge: true },
      { call: 'positionsOf([1, "1", 1], 1)', expected: [0, 2], label: 'the string "1" is not the number 1', edge: true },
      { call: 'positionsOf([], "x")', expected: [], label: 'an empty list', edge: true },
      { call: "positionsOf([NaN,NaN],NaN)", expected: [], label: "NaN never matches", edge: true },
      { call: "positionsOf([0,-0,1],-0)", expected: [0, 1], label: "both zero signs match", edge: true },
      { call: "(() => {const value={id:1};return positionsOf(Object.freeze([value,{id:1},value]),value);})()", expected: [0, 2], label: "frozen reference equality", edge: true },
      { call: "(() => {const list=[2,1,2];positionsOf(list,2);return list;})()", expected: [2, 1, 2], label: "preserve source order", edge: true },
      { call: "(() => {const list=[];const a=positionsOf(list,1),b=positionsOf(list,1);return a!==list&&a!==b&&a.length===0&&b.length===0;})()", expected: true, label: "fresh empty positions", edge: true },
    ],
  },
  {
    id: 'js-easy3-first-over-limit',
    track: 'javascript',
    topic: 'javascript',
    level: 7,
    tier: 1,
    focus: ['findIndex'],
    title: 'The first reading over the limit',
    prompt: "Write `firstOverLimit(readings, limit)`, returning the index of the first reading greater than `limit`, using `findIndex`. `firstOverLimit([3, 8, 12, 15], 10)` gives 2. A reading equal to the limit is not over it, and when no reading is over the limit the answer is -1. readings is an ordinary dense array of finite Numbers and limit is a finite Number; fractional and negative readings are valid. Compare the supplied numbers without rounding or coercion. Do not change the array; frozen inputs are valid. Target: O(n) time in the worst case, where n is the reading count and numeric comparison is constant-time; an early match can take less.",
    starter: `const firstOverLimit = (readings, limit) => {

};

// Scratch pad. Change this and press Run.
console.log(firstOverLimit([3, 8, 12, 15], 10));
`,
    skeleton: `const firstOverLimit = (readings, limit) => {
  return readings.findIndex(/* a test for a reading over the limit */);
};`,
    hints: ['`findIndex` runs your test on each item in turn and gives the index of the first one that passes, or -1 when none does.'],
    approach: [
      'Call `findIndex` on the readings.',
      'Pass a test that returns `reading > limit`. Use `>` rather than `>=`, because a reading equal to the limit is not over it.',
      'Return what `findIndex` gives. It is already -1 when nothing matches.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'firstOverLimit([3, 8, 12, 15], 10)', expected: 2 },
      { call: 'firstOverLimit([20, 1], 10)', expected: 0, label: 'the first reading can be the one', edge: true },
      { call: 'firstOverLimit([10, 11], 10)', expected: 1, label: 'equal to the limit is not over it', edge: true },
      { call: 'firstOverLimit([1, 2], 5)', expected: -1, label: 'nothing over the limit', edge: true },
      { call: 'firstOverLimit([], 0)', expected: -1, label: 'no readings', edge: true },
      { call: "firstOverLimit([0.01,0.06,0.2],0.05)", expected: 1, label: "fractional readings are not rounded", edge: true },
      { call: "firstOverLimit(Object.freeze([-0.5,-0.1,0]),-0.2)", expected: 1, label: "frozen fractional negative readings", edge: true },
      { call: "(() => {const readings=[3,1,7,9];const out=firstOverLimit(readings,5);return out===2&&readings[0]===3&&readings[1]===1&&readings[2]===7&&readings[3]===9;})()", expected: true, label: "preserve original index order", edge: true },
      { call: "firstOverLimit([0,-0],0)", expected: -1, label: "neither zero sign is over zero", edge: true },
    ],
  },
  {
    id: 'js-easy3-form-complete',
    track: 'javascript',
    topic: 'javascript',
    level: 7,
    tier: 1,
    focus: ['every', 'objects'],
    title: 'Every field filled in',
    prompt: "A form is an object whose values are the strings someone typed. Write `isComplete(form)`, returning `true` when every value holds something other than spaces, using `Object.values` and `every`. `isComplete({ name: \"Ada\", email: \"ada@example.com\" })` gives `true`, and an empty email gives `false`. A value of only spaces counts as empty. `every` gives `true` for an empty list, so a form with no fields is complete. Consider only own enumerable string-keyed fields; inherited, non-enumerable and symbol-keyed properties are ignored. Those field values are primitive strings. Blank means empty after JavaScript trim, including its whitespace and line terminators such as tabs, non-breaking spaces and BOM; a zero-width space is not removed by trim and counts as content. Inputs are ordinary data objects without getters or proxies, including frozen and null-prototype objects. Do not trim or rewrite the stored values. Target: O(n) time, where n is the number of own properties inspected plus the total UTF-16 length of included field strings, assuming linear trimming and constant-time property access.",
    starter: `const isComplete = form => {

};

// Scratch pad. Change this and press Run.
console.log(isComplete({ name: "Ada", email: "" }));
`,
    skeleton: `const isComplete = form => {
  return Object.values(form).every(/* a test for a value that is not blank */);
};`,
    hints: ["Validate the own enumerable string values, not inherited properties. Use trim only to inspect whether content remains; keep the original stored strings unchanged."],
    approach: [
      'Get the values with `Object.values(form)`.',
      'Call `every` with a test that trims each value and checks it is not `""`.',
      'Return the answer. `every` stops at the first blank value, and gives `true` when there are no values at all.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'isComplete({ name: "Ada", email: "ada@example.com" })', expected: true },
      { call: 'isComplete({ name: "Ada", email: "" })', expected: false, label: 'an empty field' },
      { call: 'isComplete({ name: "   " })', expected: false, label: 'spaces alone count as empty', edge: true },
      { call: 'isComplete({ city: "  Brno " })', expected: true, label: 'spaces around a word are fine', edge: true },
      { call: 'isComplete({})', expected: true, label: 'a form with no fields is complete', edge: true },
      { call: "isComplete(Object.create({inherited:\" \"}))", expected: true, label: "inherited fields do not count", edge: true },
      { call: "(() => {const form={own:\"ok\"};Object.defineProperty(form,\"hidden\",{value:\" \"});form[Symbol(\"s\")]=\" \";return isComplete(form);})()", expected: true, label: "hidden and symbol fields are excluded", edge: true },
      { call: "isComplete({a:\"\\t\\n\\u00a0\\ufeff\"})", expected: false, label: "JavaScript whitespace-only field", edge: true },
      { call: "isComplete({a:\"\\u200b\"})", expected: true, label: "zero-width space is content under trim", edge: true },
      { call: "isComplete(Object.freeze(Object.assign(Object.create(null),{name:\" Ada \"})))", expected: true, label: "frozen null-prototype form", edge: true },
      { call: "(() => {const form={name:\" Ada \"};const out=isComplete(form);return out===true&&form.name===\" Ada \";})()", expected: true, label: "validation preserves stored text", edge: true },
    ],
  },

  /* ── destructuring and spread ─────────────────────────────────────── */
  {
    id: 'js-easy3-options-with-defaults',
    track: 'javascript',
    topic: 'javascript',
    level: 9,
    tier: 1,
    focus: ['destructuring'],
    title: 'Options with defaults',
    prompt: "Write `makeUser(options)`, returning a fresh object with exactly `{ name, role, active }`. Destructure those options in the parameter list with defaults: name is \"Guest\", role is \"viewer\" and active is true. Omitting options or passing undefined uses an empty object. A field default applies only when the field is missing or undefined: preserve null, false, 0 and empty strings. Return values unchanged, including object references. Read only these three fields, ignore extra fields and do not mutate input. Domain: options is omitted, undefined or an ordinary object with data properties; named fields may also be inherited data properties. Ignored extra fields may have throwing getters and the object may be frozen. A null whole argument is outside this contract. Target: O(1) time under constant-cost field access: the number of extra options does not change the three fields read.",
    starter: `const makeUser = options => {

};

// Scratch pad. Change this and press Run.
console.log(makeUser({ name: "Ada" }));
`,
    skeleton: `const makeUser = ({ name = "Guest", /* role and active, with their defaults */ } = /* what to use when there is no argument */) => {
  return { name, role, active };
};`,
    hints: ['`({ name = "Guest" } = {})` takes `name` out of the argument, with a default. The `= {}` after the braces gives the function an empty object to destructure when it is called with nothing.'],
    approach: [
      'Replace the `options` parameter with an object pattern that names `name`, `role` and `active`.',
      'Give each name its default with `=` inside the pattern.',
      'Add `= {}` after the pattern, so a call with no argument destructures an empty object instead of throwing. Return the three values.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'makeUser({ name: "Ada" })', expected: { name: 'Ada', role: 'viewer', active: true } },
      { call: 'makeUser({ role: "admin", active: false })', expected: { name: 'Guest', role: 'admin', active: false }, label: 'false is a value and is kept', edge: true },
      { call: 'makeUser()', expected: { name: 'Guest', role: 'viewer', active: true }, label: 'no argument at all', edge: true },
      { call: 'makeUser({ name: undefined, role: "editor" })', expected: { name: 'Guest', role: 'editor', active: true }, label: 'undefined takes the default', edge: true },
      { call: 'makeUser({ name: null })', expected: { name: null, role: 'viewer', active: true }, label: 'null is a value and is kept', edge: true },
    ],
  },
  {
    id: 'js-easy3-highest-score',
    track: 'javascript',
    topic: 'javascript',
    level: 10,
    tier: 1,
    focus: ['spread'],
    title: 'Highest with Math.max',
    prompt: "Write `highest(scores)`, returning the largest number by spreading the array into Math.max. highest([3, 9, 4]) is 9. Return null for an empty array instead of Math.max()’s -Infinity. Keep Math.max numeric semantics: a mixture of -0 and +0 returns +0, while only -0 returns -0. Do not modify the array. Domain: an ordinary dense array of at most 10,000 finite Numbers, including signed zero; it may be frozen. The bound keeps the spread argument list within the exercise’s supported size; unbounded argument spreading is not safe in every engine. Target: O(n) time, where n is the score count, under unit-cost Number comparison. Spreading the argument list can also allocate O(n) temporary space.",
    starter: `const highest = scores => {

};

// Scratch pad. Change this and press Run.
console.log(highest([3, 9, 4]));
`,
    skeleton: `const highest = scores => {
  if (/* there are no scores */) return null;
  return Math.max(/* every score as its own argument */);
};`,
    hints: ['`Math.max` takes its numbers as separate arguments, not as one array. `Math.max(...scores)` spreads the array into those arguments.'],
    approach: [
      'Return `null` when the array is empty.',
      'Otherwise call `Math.max(...scores)`. The spread turns each item into its own argument.',
      'Return the result. The array itself is not changed.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'highest([3, 9, 4])', expected: 9 },
      { call: 'highest([7])', expected: 7 },
      { call: 'highest([2, 2])', expected: 2, label: 'a tie for the top' },
      { call: 'highest([-5, -2, -8])', expected: -2, label: 'negative scores', edge: true },
      { call: 'highest([])', expected: null, label: 'no scores gives null, not -Infinity', edge: true },
    ],
  },

  /* ── recursion ────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-count-files',
    track: 'javascript',
    topic: 'javascript',
    level: 11,
    tier: 2,
    focus: ['recursion'],
    title: 'Count the files in a folder tree',
    prompt: "A folder is `{ name, children }`, where `children` is an array of files and folders. A file is `{ name }`, with no `children`. Write `countFiles(entry)`, returning how many files `entry` holds at any depth, by recursion: a file counts as 1, and a folder adds up the files of each of its children. An empty folder holds 0 files. Domain: an ordinary acyclic tree with at most 1,000 entries and nesting depth at most 100. Each entry occurs once: a file has no children property, and a folder has a dense children array. Names can repeat and do not determine identity; count file entries, not unique names. The tree and arrays may be frozen and must not be mutated. Target: O(n) time, where n counts all visited file/folder entries under constant-cost property access; the recursive call stack uses O(h) space for height h.",
    starter: `const countFiles = entry => {

};

// Scratch pad. Change this and press Run.
console.log(countFiles({ name: "src", children: [{ name: "a.js" }, { name: "lib", children: [{ name: "b.js" }] }] }));
`,
    skeleton: `const countFiles = entry => {
  if (/* entry is a file: it has no children */) return 1;

  let total = 0;
  for (const child of entry.children) {
    total += /* the files inside child */;
  }
  return total;
};`,
    hints: ['Let `countFiles` answer for one child at a time. The base case is a file, which is 1. A folder adds up what `countFiles` says about each of its children.'],
    approach: [
      'Write the base case first: an entry without `children` is a file, so return 1.',
      'For a folder, start a total at 0 and loop over its children.',
      'Add `countFiles(child)` for each child and return the total. An empty folder never enters the loop and returns 0.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'countFiles({ name: "src", children: [{ name: "a.js" }, { name: "b.js" }] })', expected: 2 },
      { call: 'countFiles({ name: "app", children: [{ name: "index.js" }, { name: "lib", children: [{ name: "x.js" }, { name: "y.js" }] }] })', expected: 3, label: 'files inside a folder inside a folder' },
      { call: 'countFiles({ name: "notes.txt" })', expected: 1, label: 'a single file', edge: true },
      { call: 'countFiles({ name: "empty", children: [] })', expected: 0, label: 'an empty folder', edge: true },
      { call: 'countFiles({ name: "a", children: [{ name: "b", children: [{ name: "c", children: [] }] }] })', expected: 0, label: 'folders all the way down, and no files', edge: true },
    ],
  },
  {
    id: 'js-easy3-nesting-depth',
    track: 'javascript',
    topic: 'javascript',
    level: 11,
    tier: 2,
    focus: ['recursion'],
    title: 'How deep it goes',
    prompt: "Write `depth(list)`, returning how many levels of arrays there are, by recursion. An array that holds no arrays has depth 1, and an array that holds arrays is one level deeper than the deepest of them. `depth([1, [2, [3]]])` gives 3, and `depth([])` gives 1. Domain: an acyclic nesting of ordinary dense arrays with at most 1,000 total arrays plus item slots and depth at most 100. Non-array values, including null, objects and strings, are opaque: do not inspect inside them. Inputs may be frozen and must not be modified. Target: O(n) time, where n is 1 plus the total visited arrays and item slots, using unit-cost Array.isArray and property access. Recursive depth is O(h).",
    starter: `const depth = list => {

};

// Scratch pad. Change this and press Run.
console.log(depth([1, [2, [3]]]));
`,
    skeleton: `const depth = list => {
  let deepest = 0;

  for (const item of list) {
    if (Array.isArray(item)) {
      // keep the larger of deepest and the depth of item
    }
  }

  return /* one level for list itself, plus the deepest inside it */;
};`,
    hints: ['`Array.isArray(item)` tells an inner array from a plain value. Call `depth(item)` on each inner array and keep the largest answer.'],
    approach: [
      'Keep the deepest inner depth found so far, starting at 0.',
      'Loop over the items. For each inner array, compare `depth(item)` with the deepest so far and keep the larger.',
      'Return 1 plus the deepest. With no inner arrays, that is 1.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'depth([1, 2, 3])', expected: 1 },
      { call: 'depth([1, [2, [3]]])', expected: 3 },
      { call: 'depth([[[3, [4]]], 2, [1]])', expected: 4, label: 'the deepest branch decides, wherever it sits' },
      { call: 'depth([])', expected: 1, label: 'an empty array is one level', edge: true },
      { call: 'depth([[], [[]]])', expected: 3, label: 'empty inner arrays still count', edge: true },
    ],
  },

  /* ── closures and higher-order functions ──────────────────────────── */
  {
    id: 'js-easy3-changed-since-last',
    track: 'javascript',
    topic: 'javascript',
    level: 12,
    tier: 2,
    focus: ['closures'],
    title: 'Did it change?',
    prompt: "Write `makeChangeWatcher()`, returning a function `changed(value)`. Its first call returns `true`. Every later call returns `true` when `value` is not strictly equal to the value of the call before it, and `false` when it is. Keep the previous value in a variable the returned function closes over. A first value of `undefined` still counts as a change, and each watcher remembers only its own values. Use JavaScript !== semantics exactly: repeated NaN counts as a change, +0 and -0 compare equal, and objects/functions/symbols compare by identity rather than by their contents. Do not inspect or mutate supplied objects. Domain: at most 1,000 calls per watcher with arbitrary JavaScript values; strings have at most 1,000 UTF-16 units. Target: O(1) time per call in the unit-cost bounded-value comparison model, with O(1) stored values per watcher, independent of call history length.",
    starter: `const makeChangeWatcher = () => {

};

// Scratch pad. Uncomment once your function returns a function.
// const changed = makeChangeWatcher();
// console.log(changed(1), changed(1), changed(2));
`,
    skeleton: `const makeChangeWatcher = () => {
  let seenAny = false;
  let previous;

  return value => {
    const isChange = /* the first call, or value differs from previous */;
    // remember this value, and that a call has happened
    return isChange;
  };
};`,
    hints: ['A single `previous` variable cannot tell "no call yet" apart from "the last value was `undefined`". Keep a separate flag for whether any call has happened.'],
    approach: [
      'Inside `makeChangeWatcher`, declare a flag for "a value has been seen" and a variable for the previous value.',
      'In the returned function, a call is a change when the flag is still false or when `value !== previous`.',
      'Store the value and set the flag before returning, so the next call compares against this one.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: '(() => { const changed = makeChangeWatcher(); return [changed(1), changed(1), changed(2), changed(1)]; })()', expected: [true, false, true, true] },
      { call: '(() => { const changed = makeChangeWatcher(); return [changed("a"), changed("a"), changed("a")]; })()', expected: [true, false, false] },
      { call: '(() => { const changed = makeChangeWatcher(); return [changed(undefined), changed(undefined)]; })()', expected: [true, false], label: 'a first undefined is a change', edge: true },
      { call: '(() => { const a = makeChangeWatcher(); const b = makeChangeWatcher(); a(5); return b(5); })()', expected: true, label: 'each watcher keeps its own values', edge: true },
      { call: '(() => { const changed = makeChangeWatcher(); return [changed(0), changed("0")]; })()', expected: [true, true], label: 'the string "0" is not the number 0', edge: true },
    ],
  },
  {
    id: 'js-easy3-multiply-by',
    track: 'javascript',
    topic: 'javascript',
    level: 15,
    tier: 1,
    focus: ['higher-order', 'closures'],
    title: 'A function that makes functions',
    prompt: "Write `multiplyBy(factor)`, a higher-order function that returns a new function. The new function takes one number and returns it multiplied by `factor`. `multiplyBy(3)(4)` gives 12, and `[1, 2, 3].map(multiplyBy(2))` gives `[2, 4, 6]`. Each returned function keeps its own factor. Domain: factor and each supplied value are finite Numbers from -1,000,000 through 1,000,000, including signed zero. Use ordinary Number multiplication without rounding, coercing strings or replacing falsy products. Each factory call returns a fresh function, whose factor stays fixed across repeated/interleaved calls. Target: O(1) time and O(1) state for creating a multiplier or calling it under unit-cost Number arithmetic.",
    starter: `const multiplyBy = factor => {

};

// Scratch pad. Uncomment once your function returns a function.
// console.log([1, 2, 3].map(multiplyBy(2)));
`,
    skeleton: `const multiplyBy = factor => {
  return /* a function of one number that multiplies it by factor */;
};`,
    hints: ['A function can return another function. The inner one can still read `factor` after `multiplyBy` has returned.'],
    approach: [
      'Return an arrow function that takes one parameter, `n`.',
      'Inside it, return `n * factor`.',
      'Each call to `multiplyBy` makes a new function with its own `factor`, so `multiplyBy(2)` and `multiplyBy(3)` never interfere.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'multiplyBy(3)(4)', expected: 12 },
      { call: '[1, 2, 3].map(multiplyBy(2))', expected: [2, 4, 6] },
      { call: '(() => { const double = multiplyBy(2); const triple = multiplyBy(3); return [double(5), triple(5)]; })()', expected: [10, 15], label: 'each function keeps its own factor' },
      { call: 'multiplyBy(0)(7)', expected: 0, label: 'a factor of 0', edge: true },
      { call: 'typeof multiplyBy(2)', expected: 'function', label: 'it returns a function', edge: true },
    ],
  },

  /* ── JSON ─────────────────────────────────────────────────────────── */
  {
    id: 'js-easy3-parse-or-fallback',
    track: 'javascript',
    topic: 'javascript',
    level: 19,
    tier: 1,
    focus: ['json'],
    title: 'Parse JSON safely',
    prompt: "Write `parseOr(text, fallback)`, returning what `JSON.parse(text)` gives, or `fallback` when the text is not valid JSON. `JSON.parse` throws on bad input, so call it inside `try` and return the fallback from `catch`. `parseOr(\"[1, 2]\", [])` gives `[1, 2]`, and `parseOr(\"{bad\", {})` gives `{}`. Valid JSON such as `\"0\"` or `\"null\"` parses to a real value, and that value is kept. Domain: text is a string of at most 10,000 UTF-16 units; valid JSON has nesting depth at most 100. Use JSON.parse with no reviver. Keep every valid parsed value, including false, null, empty strings and signed zero; parsing is not schema validation. On a syntax error return the exact fallback reference/value without inspecting or cloning it. Inputs/fallback objects must not be mutated. Target: O(n) time in the usual linear JSON-parsing model, where n is 1 plus text length; parsing and output allocation belong to the built-in, not a constant-time operation.",
    starter: `const parseOr = (text, fallback) => {

};

// Scratch pad. Change this and press Run.
console.log(parseOr("[1, 2]", []), parseOr("{bad", {}));
`,
    skeleton: `const parseOr = (text, fallback) => {
  try {
    return /* the parsed text */;
  } catch {
    return /* the value to use instead */;
  }
};`,
    hints: ['`try` runs its block, and when anything in it throws, `catch` runs instead. Return the parsed value from `try` and the fallback from `catch`.'],
    approach: [
      'Open a `try` block and return `JSON.parse(text)` from it.',
      'In `catch`, return the fallback.',
      'Do not test the parsed value with `||`: a valid `0` or `null` would be swapped for the fallback.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'parseOr(\'{"a": 1}\', {})', expected: { a: 1 } },
      { call: 'parseOr("[1, 2]", [])', expected: [1, 2] },
      { call: 'parseOr("{bad", {})', expected: {}, label: 'invalid JSON gives the fallback', edge: true },
      { call: 'parseOr("", null)', expected: null, label: 'an empty string is not JSON', edge: true },
      { call: 'parseOr("0", 5)', expected: 0, label: 'a valid 0 is kept', edge: true },
    ],
  },
  {
    id: 'js-easy3-pretty-json',
    track: 'javascript',
    topic: 'javascript',
    level: 19,
    tier: 1,
    focus: ['json'],
    title: 'Save JSON people can read',
    prompt: "Write `toFileText(value)`, returning `value` as JSON indented by two spaces and followed by one newline, the way a settings file is saved. Pass the indent as the third argument of `JSON.stringify`. `toFileText({ a: 1 })` gives three lines, `{`, `  \"a\": 1` and `}`, then a final newline. Domain: an acyclic ordinary JSON data value: null, Boolean, finite Number, string, dense array or object with enumerable own string-keyed data properties. No getters, toJSON hooks, undefined, functions, symbols or BigInts; nesting depth is at most 30 and the result at most 100,000 UTF-16 units. Inputs may be frozen. Preserve normal JSON property order and escaping, do not mutate or sort the input, and append exactly one LF newline. Target: O(n) time in an output-sensitive serialization model, where n is 1 plus the emitted text length, including indentation.",
    starter: `const toFileText = value => {

};

// Scratch pad. Change this and press Run.
console.log(toFileText({ name: "shark", tags: ["js"] }));
`,
    skeleton: `const toFileText = value => {
  return JSON.stringify(value, /* no replacer */, /* the indent */) + /* a final newline */;
};`,
    hints: ['`JSON.stringify(value, null, 2)` puts each property on its own line, indented by two spaces. The second argument is a replacer; `null` means no replacer, while normal JSON serialization rules still apply.'],
    approach: [
      'Call `JSON.stringify` with `null` as the second argument and `2` as the third.',
      'Append exactly one LF newline (`"\\n"`) as required by this file format.',
      'Return the string. Empty objects and arrays stay on one line as `{}` and `[]`.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'toFileText({ a: 1 })', expected: '{\n  "a": 1\n}\n' },
      { call: 'toFileText([1, 2])', expected: '[\n  1,\n  2\n]\n' },
      { call: 'toFileText({ name: "shark", tags: [] })', expected: '{\n  "name": "shark",\n  "tags": []\n}\n', label: 'an empty array stays on one line', edge: true },
      { call: 'toFileText({})', expected: '{}\n', label: 'an empty object', edge: true },
    ],
  },

  /* ── promises and timers ──────────────────────────────────────────── */
  {
    id: 'js-easy3-list-failures',
    track: 'javascript',
    topic: 'javascript',
    level: 21,
    tier: 2,
    focus: ['promises'],
    title: 'Which ones failed',
    prompt: "Write `failureMessages(promises)`. Wait for every promise to settle with `Promise.allSettled`, then resolve to the `message` of each one that rejected, in the order the promises were given. `Promise.all` rejects as soon as one input rejects, without cancelling the others; `allSettled` waits for every outcome. Every rejection is an `Error`. When nothing rejects, resolve to `[]`. promises is a read-only dense array of at most 1000 ordinary native Promises and may be frozen. Consume its initial membership during the call. Fulfillment values are opaque, including Error objects, and are never failures just because of their type. Rejection reasons are Error instances with ordinary string message data of at most 1000 UTF-16 code units; preserve empty and repeated messages. Read messages after all input settlements, so caller edits to an Error message before the last settlement are visible. Return a native Promise immediately and a fresh messages array on every call. Do not change the inputs. Target: O(n) time for wrapper registration/filter/map work and O(n) space for settlements/output, where n is 1 + promises.length, excluding waiting, producer work and host scheduling.",
    starter: `const failureMessages = promises => {

};

// Scratch pad. Uncomment once your function returns a promise.
// failureMessages([Promise.resolve(1), Promise.reject(new Error("timeout"))]).then(messages => console.log(messages));
`,
    skeleton: `const failureMessages = promises => {
  return Promise.allSettled(promises).then(results => {
    // keep the results whose status is "rejected", then take reason.message from each
  });
};`,
    hints: ['Each result from `allSettled` is `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`, where `reason` is the error the promise rejected with.'],
    approach: [
      'Pass the promises to `Promise.allSettled` and continue with `.then`.',
      'Filter the results down to those with `status === "rejected"`.',
      'Map each of those to `result.reason.message`. The results come in the order the promises were given.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: '(() => { const failing = Promise.reject(new Error("timeout")); failing.catch(() => {}); return failureMessages([Promise.resolve(1), failing, Promise.resolve(3)]); })()', expected: ['timeout'], async: true },
      { call: 'failureMessages([Promise.resolve("a"), Promise.resolve("b")])', expected: [], label: 'nothing failed', async: true },
      { call: '(() => { const slow = new Promise((resolve, reject) => setTimeout(() => reject(new Error("slow")), 20)); slow.catch(() => {}); const fast = Promise.reject(new Error("fast")); fast.catch(() => {}); return failureMessages([slow, fast]); })()', expected: ['slow', 'fast'], label: 'in the order given, not the order they failed', edge: true, async: true },
      { call: 'failureMessages([])', expected: [], label: 'no promises', edge: true, async: true },
    ],
  },
  {
    id: 'js-easy3-give-up-after',
    track: 'javascript',
    topic: 'javascript',
    level: 21,
    tier: 2,
    focus: ['timers', 'promises'],
    title: 'Give up after a while',
    prompt: "Write `withTimeout(promise, ms, fallback)`, resolving to what `promise` resolves to if it settles within `ms` milliseconds, and to `fallback` if it does not. Build a second promise that resolves to `fallback` from a `setTimeout`, and let `Promise.race` pick whichever settles first. A rejection that arrives in time passes through as a rejection. promise is an ordinary native Promise with standard methods. ms is an integer from 0 through 1000. fallback is any opaque nonthenable value, including a function, Symbol or frozen record; do not invoke or clone it. Preserve exact fulfilled values and rejection reasons, including object identity, NaN and -0. Return a new native Promise immediately. First observed settlement wins: an already settled input beats a zero-delay timer; a zero timeout is still deferred. A timeout does not cancel the original producer, and its later settlement must not replace the fallback. Timers may run later than requested; no exact elapsed-time deadline is promised. Target: O(1) time and retained wrapper/timer state, excluding waiting, input producer work and host scheduling.",
    starter: `const withTimeout = (promise, ms, fallback) => {

};

// Scratch pad. Uncomment once your function returns a promise.
// withTimeout(new Promise(resolve => setTimeout(() => resolve("late"), 50)), 10, "gave up").then(value => console.log(value));
`,
    skeleton: `const withTimeout = (promise, ms, fallback) => {
  const timeout = new Promise(resolve => {
    // resolve with fallback after ms milliseconds
  });
  return /* whichever of promise and timeout settles first */;
};`,
    hints: ['`Promise.race([a, b])` settles the same way as whichever of `a` and `b` settles first, with its value or with its error.'],
    approach: [
      'Create a promise that calls `resolve(fallback)` inside `setTimeout(…, ms)`.',
      'Pass the original promise and the timeout promise to `Promise.race`.',
      'Return the race. A fast value wins, a slow one loses to the fallback, and an early rejection rejects the race.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'withTimeout(Promise.resolve("fast"), 50, "gave up")', expected: 'fast', async: true },
      { call: 'withTimeout(new Promise(resolve => setTimeout(() => resolve("late"), 50)), 10, "gave up")', expected: 'gave up', label: 'too slow gives the fallback', async: true },
      { call: 'withTimeout(new Promise(resolve => setTimeout(() => resolve("in time"), 10)), 50, "gave up")', expected: 'in time', label: 'a slow value that is still in time', edge: true, async: true },
      { call: 'withTimeout(new Promise(() => {}), 20, null)', expected: null, label: 'a promise that never settles', edge: true, async: true },
      { call: '(() => { const failing = Promise.reject(new Error("broken")); failing.catch(() => {}); return withTimeout(failing, 50, "gave up").catch(error => error.message); })()', expected: 'broken', label: 'an early rejection passes through', edge: true, async: true },
    ],
  },

  /* ── async/await ──────────────────────────────────────────────────── */
  {
    id: 'js-easy3-cache-or-load',
    track: 'javascript',
    topic: 'javascript',
    level: 22,
    tier: 2,
    focus: ['async-await'],
    title: 'Always a promise',
    prompt: "Write an `async` function `getValue(cache, key, load)`. When `cache` already holds `key`, return the cached value. Otherwise `await load(key)`, store the result in the cache under `key` as an own property, and return it. A plain `cache[key] = value` does that for every key except `__proto__`, which needs `Object.defineProperty`. Because the function is `async`, the caller gets a promise both times, even when the value came straight from the cache. A cached `0` is a real value and is used. cache is an extensible ordinary object or null-prototype record with ordinary writable data properties. Only own keys count: inherited toString, constructor or __proto__ are not cache hits. key is a string up to 1000 UTF-16 units, including empty text. Cached/loaded values are opaque nonthenable values, including undefined, functions, Symbols, NaN and -0; preserve their exact identities. On a miss call load once with exactly key; it returns an ordinary native Promise or throws synchronously. Store only a fulfilled result as an own writable/enumerable/configurable data property, without changing the cache prototype or other entries. Rejection/throw forwards the original reason and must not store a failed entry. Return a new native Promise immediately on both paths. This exercise does not coalesce concurrent misses. Target: O(1) time and wrapper state assuming average constant-time own-property access/definition, excluding load work, waiting and host scheduling.",
    starter: `const getValue = (cache, key, load) => {

};

// Scratch pad. Uncomment once your function returns a promise.
// getValue({}, "b", key => Promise.resolve(key + "!")).then(value => console.log(value));
`,
    skeleton: `const getValue = async (cache, key, load) => {
  if (/* cache holds key */) return cache[key];

  const value = /* wait for load(key) */;
  // store value in the cache
  return value;
};`,
    hints: ['An `async` function wraps whatever it returns in a promise, so a plain `return cache[key]` still reaches the caller as a promise. Use `Object.hasOwn(cache, key)`: a cached `0` or `undefined` counts, but an inherited property does not.'],
    approach: [
      'Mark the function `async`.',
      'If the cache owns the key, return its value. The `async` keyword makes that a promise.',
      'Otherwise `await load(key)`, define the result as an own data property under the key, and return it. Use Object.defineProperty so a literal __proto__ key does not invoke an inherited setter. The next call for that key finds it in the cache.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'getValue({ a: 1 }, "a", () => Promise.resolve(9))', expected: 1, async: true },
      { call: '(() => { const cache = {}; return getValue(cache, "b", key => Promise.resolve(key + "!")).then(value => [value, cache.b]); })()', expected: ['b!', 'b!'], label: 'a loaded value is stored', async: true },
      { call: '(() => { const result = getValue({ a: 1 }, "a", () => Promise.resolve(9)); return result instanceof Promise; })()', expected: true, label: 'a cached value still arrives as a promise', edge: true },
      { call: '(() => { let calls = 0; const load = () => { calls += 1; return Promise.resolve(5); }; const cache = {}; return getValue(cache, "x", load).then(() => getValue(cache, "x", load)).then(() => calls); })()', expected: 1, label: 'the second call reads the cache', edge: true, async: true },
      { call: 'getValue({ zero: 0 }, "zero", () => Promise.resolve(99))', expected: 0, label: 'a cached 0 is used', edge: true, async: true },
    ],
  },
  {
    id: 'js-easy3-user-then-posts',
    track: 'javascript',
    topic: 'javascript',
    level: 22,
    tier: 2,
    focus: ['async-await'],
    title: 'First the user, then the posts',
    prompt: "Write an `async` function `loadProfile(loadUser, loadPosts)`. `loadUser()` resolves to `{ id, name }`, and `loadPosts(id)` resolves to that user\u2019s posts as an array. The second call needs the id from the first, so `await` the user before asking for the posts. Return `{ name, postCount }`. If either call rejects, the promise `loadProfile` returns rejects with the same error. Both callbacks are supplied ordinary functions returning ordinary native Promises, or throwing synchronously. Call loadUser once with no arguments. Its fulfillment is a stable read-only record with integer id from 0 through 1000000000 and string name up to 200 UTF-16 units, including empty/Unicode text. Only after it fulfills, call loadPosts exactly once with that id as its only argument; do not call it after a user failure. It fulfills with a read-only array of at most 1000 posts, possibly sparse/frozen; postCount is its length, not the count of truthy/present entries. Leave both inputs unchanged and return a fresh plain { name, postCount } record in a new native Promise. Forward the exact original throw/rejection reason from either callback, including non-Error values. Target: O(1) time and wrapper/result state: reading array.length does not scan posts. Exclude callback work, waiting and host scheduling.",
    starter: `const loadProfile = async (loadUser, loadPosts) => {

};

// Scratch pad. Change this and press Run.
loadProfile(() => Promise.resolve({ id: 7, name: "Ada" }), id => Promise.resolve(["a", "b"])).then(profile => console.log(profile));
`,
    skeleton: `const loadProfile = async (loadUser, loadPosts) => {
  const user = /* wait for the user */;
  const posts = /* wait for the posts of user.id */;
  return { name: user.name, postCount: /* how many posts */ };
};`,
    hints: ['Each `await` pauses the function until its promise settles, so the line after `const user = await loadUser()` can already use `user.id`.'],
    approach: [
      'Await `loadUser()` and keep the user.',
      'Await `loadPosts(user.id)`. This call cannot start before the user has arrived.',
      'Return the user’s name and the length of the posts array. You need no `try`: a rejection should reach the caller.',
    ],
    verify: 'tests',
    estimatedMinutes: 10,
    tests: [
      { call: 'loadProfile(() => Promise.resolve({ id: 7, name: "Ada" }), id => Promise.resolve(id === 7 ? ["a", "b"] : []))', expected: { name: 'Ada', postCount: 2 }, async: true },
      { call: '(() => { const asked = []; return loadProfile(() => Promise.resolve({ id: 4, name: "Kai" }), id => { asked.push(id); return Promise.resolve(["p"]); }).then(() => asked); })()', expected: [4], label: 'the posts are asked for once, with the user’s id', async: true },
      { call: 'loadProfile(() => Promise.resolve({ id: 3, name: "Lin" }), () => Promise.resolve([]))', expected: { name: 'Lin', postCount: 0 }, label: 'no posts', edge: true, async: true },
      { call: 'loadProfile(() => new Promise(resolve => setTimeout(() => resolve({ id: 1, name: "Slow" }), 20)), id => Promise.resolve(id === 1 ? ["x", "y", "z"] : []))', expected: { name: 'Slow', postCount: 3 }, label: 'a slow user is waited for', edge: true, async: true },
      { call: 'loadProfile(() => Promise.reject(new Error("no user")), () => Promise.resolve([])).catch(error => error.message)', expected: 'no user', label: 'a rejection reaches the caller', edge: true, async: true },
    ],
  },

  /* ── sort, as numbers ─────────────────────────────────────────────── */
  {
    id: 'js-easy3-sort-numbers',
    track: 'javascript',
    topic: 'javascript',
    level: 24,
    tier: 1,
    focus: ['sort'],
    title: 'Sort numbers as numbers',
    prompt: "Write `sortNumbers(numbers)`, returning a new array of the numbers from smallest to largest. Without a compare function, `sort` compares items as text, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Pass a compare function that subtracts one number from the other, and sort a copy so `numbers` itself is not changed. Domain: an ordinary dense array of at most 1,000 finite Numbers from -1,000,000 through 1,000,000, possibly frozen. Return a fresh array even for empty input, preserving duplicates and stable order among equal values, including the signs/order of -0 and +0. Target: O(n log n) time under the comparison-sorting model, where n is array length; the language standard does not prescribe a particular sort algorithm or engine timing. The returned copy uses O(n) result space.",
    starter: `const sortNumbers = numbers => {

};

// Scratch pad. Change this and press Run.
console.log(sortNumbers([10, 9, 1, 100]));
`,
    skeleton: `const sortNumbers = numbers => {
  return [...numbers].sort(/* (a, b) => a negative number when a comes first */);
};`,
    hints: ['`sort((a, b) => a - b)` puts `a` first whenever the result is negative, so smaller numbers come first. `sort` changes the array it is called on, so copy it with `[...numbers]` first.'],
    approach: [
      'Copy the array with `[...numbers]` or `slice()`.',
      'Sort the copy with the compare function `(a, b) => a - b`.',
      'Return the sorted copy.',
    ],
    verify: 'tests',
    estimatedMinutes: 5,
    tests: [
      { call: 'sortNumbers([10, 9, 1, 100])', expected: [1, 9, 10, 100] },
      { call: 'sortNumbers([3, -2, 0])', expected: [-2, 0, 3], label: 'negative numbers' },
      { call: 'sortNumbers([5])', expected: [5], label: 'one number', edge: true },
      { call: 'sortNumbers([])', expected: [], label: 'no numbers', edge: true },
      { call: '(() => { const numbers = [3, 1, 2]; sortNumbers(numbers); return numbers; })()', expected: [3, 1, 2], label: 'the input keeps its order', edge: true },
    ],
  },
];
