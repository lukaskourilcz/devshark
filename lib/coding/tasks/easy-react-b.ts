// The Easy band of the React track, second wave (#226).
//
// The first wave left no React tag short, but ten of the tags on React Medium
// challenges sat at exactly three Easy challenges: useRef, useContext, custom
// hooks, timers, pagination, slice, abort, accessibility, derived state and
// splice. Each challenge here practises one or two of them, and together they
// bring all ten to six. Effect cleanup and useEffect gain one each.
//
// Same rules as the first wave: ten minutes or less, a starter that fails its
// own suite, a first focus tag whose documentation page ends the hint ladder,
// and three or more hidden cases beside the solutions (`hiddenSuite`, see
// `../react-hidden.ts`). The suite header and the hand-answered fetch come
// from the first wave. Solutions live in `../solutions/easy-react-b.ts`, and
// `EASY_BAND` in `../catalog.ts` lists this file.
//
// Task bodies only: prompts, starters, visible tests, hints. No solutions.

import type { CodingTaskSource } from '../types';
import { FAKE_FETCH, header } from './easy-react-a';

export const EASY_REACT_B_TASKS: CodingTaskSource[] = [
  /* ── useRef ───────────────────────────────────────────────────────── */
  {
    id: 'react-easy3-send-latest-draft',
    track: 'react',
    topic: 'react',
    level: 14,
    tier: 2,
    focus: ['useRef', 'timers'],
    title: 'Send the latest draft',
    prompt: `"Send later" sends the message 300 milliseconds after the click and shows "Sent: <text>". Whatever you type during that wait belongs in the message, but the timeout reads \`draft\` from the render in which you clicked, so it sends the old text. Keep the latest draft in a ref as well: set \`draftRef.current\` in the change handler, and read \`draftRef.current\` when the timeout fires. If the field is empty by then, nothing is sent. Each click schedules its own 300 ms wait and reads the current raw text when that wait ends; keep spaces and literal text unchanged, up to 2000 UTF-16 code units of single-line text. An empty draft clears the sent line at the deadline, including a previous result. Parent renders must not restart a pending wait. Clear all pending timeouts on unmount and keep separate instances independent. Browser callbacks may run later than the requested delay.`,
    starter: `import React, { useEffect, useRef, useState } from 'react';

const App = () => {
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('');

  const change = (event) => {
    setDraft(event.target.value);
  };

  const sendLater = () => {
    setTimeout(() => setSent(draft), 300);
  };

  return <main>
    <h2>Send the latest draft</h2>
    <label>Message <input value={draft} onChange={change} /></label>
    <button type="button" onClick={sendLater}>Send later</button>
    <p>{sent ? 'Sent: ' + sent : ''}</p>
  </main>;
};

export default App;
`,
    skeleton: `const draftRef = useRef('');

const change = (event) => {
  setDraft(event.target.value);
  // keep the same text in draftRef.current
};

const sendLater = () => {
  setTimeout(() => setSent(/* the latest draft */), 300);
};

// Track each pending timeout in a ref-backed Set. Remove it when it fires.
// In an effect cleanup, clear every pending timeout and empty the Set.`,
    hints: ['Each render makes new handler functions, and each one sees the state of its own render. A timeout keeps the function it was given, so it keeps that render\'s `draft`. A ref is one object shared by every render, so `ref.current` read later gives the value written last.'],
    approach: [
      'Create `const draftRef = useRef("")` in App.',
      'In `change`, set `draftRef.current = event.target.value` beside the `setDraft` call.',
      'In the timeout, call `setSent(draftRef.current)` instead of `setSent(draft)`. Keep the id of every pending timeout in a ref-backed Set, remove it when it fires, and clear them all in an effect cleanup, so an unmounted page leaves no timer behind.',
    ],
    verify: 'tests',
    estimatedMinutes: 7,
    suite: `${header()}
const type = value => fireEvent.change(screen.getByLabelText('Message'), { target: { value } });
const send = () => fireEvent.click(screen.getByRole('button', { name: 'Send later' }));
const wait = ms => act(() => new Promise(resolve => setTimeout(resolve, ms)));
const line = container => container.querySelector('p').textContent;

test('nothing is sent before the wait ends', () => {
  const { container } = render(<App />);
  type('Hi');
  send();
  expect(line(container)).toBe('');
});

test('the message is sent after the wait', async () => {
  const { container } = render(<App />);
  type('Hi');
  send();
  await wait(350);
  expect(line(container)).toBe('Sent: Hi');
});

test('text typed during the wait is sent', async () => {
  const { container } = render(<App />);
  type('Hi');
  send();
  type('Hi there');
  await wait(350);
  expect(line(container)).toBe('Sent: Hi there');
});

const withAuditClock = async (body) => {
  const hosts = typeof window !== 'undefined' && window !== globalThis ? [globalThis, window] : [globalThis];
  const names = ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'];
  const real = hosts.map(host => names.map(name => host[name]));
  const realNow = Date.now;
  const epoch = realNow();
  const timers = new Map();
  let now = 0;
  let serial = 0;
  // Ids far above a real timer's, so a component that clears one after the
  // case has ended clears nothing else.
  const start = (callback, ms, args, repeat) => {
    serial += 1;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(1000000000 + serial, { at: now + delay, order: serial, every: repeat ? Math.max(1, delay) : 0, callback, args });
    return 1000000000 + serial;
  };
  const stop = id => { timers.delete(id); };
  const fake = {
    setTimeout: (callback, ms, ...args) => start(callback, ms, args, false),
    clearTimeout: stop,
    setInterval: (callback, ms, ...args) => start(callback, ms, args, true),
    clearInterval: stop,
  };
  hosts.forEach(host => names.forEach(name => { host[name] = fake[name]; }));
  Date.now = () => epoch + now;
  const clock = {
    pending: () => timers.size,
    tick: async ms => {
      const end = now + ms;
      for (;;) {
        let id = null;
        let due = null;
        for (const [key, timer] of timers) {
          if (timer.at <= end && (!due || timer.at < due.at || (timer.at === due.at && timer.order < due.order))) {
            id = key;
            due = timer;
          }
        }
        if (!due) break;
        now = due.at;
        if (due.every) {
          serial += 1;
          due.at += due.every;
          due.order = serial;
        } else {
          timers.delete(id);
        }
        await act(async () => { if (typeof due.callback === 'function') due.callback(...due.args); });
      }
      now = end;
    },
  };
  try {
    await body(clock);
  } finally {
    hosts.forEach((host, index) => names.forEach((name, n) => { host[name] = real[index][n]; }));
    Date.now = realNow;
  }
};
test('a send waits the complete 300 ms before reading the latest text',()=>withAuditClock(async clock=>{
 const view=render(<App/>);type('first');send();await clock.tick(299);expect(line(view.container)).toBe('');type(' latest ');await clock.tick(1);expect(line(view.container)).toBe('Sent:  latest ');
}));`,
  },
  {
    id: 'react-easy3-give-focus-back',
    track: 'react',
    topic: 'react',
    level: 14,
    tier: 2,
    focus: ['useRef', 'accessibility'],
    title: 'Give the focus back',
    prompt: `"Rename" opens a small form, and its field takes the keyboard focus. When the form closes, by Save, by Cancel or by the Escape key, the field leaves the page and the focus drops to the page body, so a keyboard user has to find their place again. Put a ref on the Rename button and call \`focus()\` on it whenever the form closes. Escape anywhere in the form closes it without saving. Save keeps the raw name exactly, including empty text, spaces, Unicode and literal markup, up to 2000 UTF-16 code units of single-line text. Cancel and Escape discard only the draft; opening again starts from the saved name. Prevent normal form navigation on submit. Parent renders must preserve an open draft, and each instance must return focus to its own Rename button.`,
    starter: `import React, { useRef, useState } from 'react';

const App = () => {
  const [name, setName] = useState('Reef survey');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);

  const open = () => {
    setDraft(name);
    setEditing(true);
  };

  const close = () => {
    setEditing(false);
  };

  const save = (event) => {
    event.preventDefault();
    setName(draft);
    close();
  };

  return <main>
    <h2>Give the focus back</h2>
    <p>Project: {name}</p>
    <button type="button" onClick={open}>Rename</button>
    {editing && (
      <form onSubmit={save}>
        <label>New name <input autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} /></label>
        <button type="submit">Save</button>
        <button type="button" onClick={close}>Cancel</button>
      </form>
    )}
  </main>;
};

export default App;
`,
    skeleton: `const renameRef = useRef(null);

const close = () => {
  setEditing(false);
  // move the focus to the Rename button
};

// <button type="button" ref={renameRef} onClick={open}>Rename</button>
// <form onSubmit={save} onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>`,
    hints: ['When the element that has the focus leaves the page, the browser moves the focus to the `body`. The Rename button stays on the page the whole time, so the handler that closes the form can focus it straight away.'],
    approach: [
      'Create `const renameRef = useRef(null)` and pass `ref={renameRef}` to the Rename button.',
      'In `close`, call `renameRef.current.focus()` after `setEditing(false)`. Save and Cancel both go through `close`.',
      'Give the form an `onKeyDown` handler that calls `close()` when `event.key` is "Escape". Key events from the field and the buttons bubble up to it.',
    ],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `${header()}
const rename = () => screen.getByRole('button', { name: 'Rename' });
const field = () => screen.queryByLabelText('New name');

test('Rename puts the focus in the field', () => {
  render(<App />);
  fireEvent.click(rename());
  expect(document.activeElement).toBe(field());
});

test('Cancel gives the focus back to Rename', () => {
  render(<App />);
  fireEvent.click(rename());
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(field()).toBe(null);
  expect(document.activeElement).toBe(rename());
});

test('Save renames and gives the focus back', () => {
  const { container } = render(<App />);
  fireEvent.click(rename());
  fireEvent.change(field(), { target: { value: 'Kelp count' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(container.querySelector('p').textContent).toBe('Project: Kelp count');
  expect(document.activeElement).toBe(rename());
});

test('Save keeps spaces and literal text in the name',()=>{
 const view=render(<App/>);fireEvent.click(rename());const value='  Reef <b> 🦈  ';fireEvent.change(field(),{target:{value}});fireEvent.click(screen.getByRole('button',{name:'Save'}));expect(view.container.querySelector('p').textContent).toBe('Project: '+value);expect(document.activeElement).toBe(rename());
});`,
  },

  /* ── custom hooks ─────────────────────────────────────────────────── */
  {
    id: 'react-easy3-use-outside-click',
    track: 'react',
    topic: 'react',
    level: 21,
    tier: 2,
    focus: ['custom-hook', 'useRef'],
    title: 'A useOutsideClick hook',
    prompt: `"Filters" opens a panel of options, and a press anywhere outside should close it. Write and export \`useOutsideClick(ref, onOutside)\`. In an effect, listen for \`mousedown\` on \`document\` and call \`onOutside\` when \`ref.current\` does not contain the event's \`target\`; remove the same listener in the effect's cleanup. In App, put a ref on the \`div\` that holds both the button and the panel. A press on Filters then counts as inside, and the button can still close the panel itself. Read the current ref.current and latest onOutside callback after each committed render. If ref.current is null, ignore the event. The element itself and all nested nodes count as inside; a different referenced element after a ref update becomes the new inside area. Normal mousedown targets in this exercise are DOM nodes. Match both callback and capture phase when removing a listener, or abort its signal. Repeated parent/callback/ref updates must not leave extra active listeners. Separate hooks may share a native listener if callbacks and ownership remain correct; the final unmount must remove it. Keep aria-expanded and panel state consistent through repeated ordinary open/close cycles, and start a fresh App closed.`,
    starter: `import React, { useEffect, useRef, useState } from 'react';

// Write and export useOutsideClick here.

const App = () => {
  const [open, setOpen] = useState(false);

  return <main>
    <h2>A useOutsideClick hook</h2>
    <div className="filters">
      <button type="button" aria-expanded={open} onClick={() => setOpen((previous) => !previous)}>Filters</button>
      {open && (
        <fieldset>
          <legend>Show</legend>
          <label><input type="checkbox" /> In stock</label>
          <label><input type="checkbox" /> On sale</label>
        </fieldset>
      )}
    </div>
    <p>12 results</p>
  </main>;
};

export default App;
`,
    skeleton: `export const useOutsideClick = (ref, onOutside) => {
  useEffect(() => {
    const onMouseDown = (event) => {
      // call onOutside when ref.current does not contain event.target
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => /* remove the same listener */;
  }, [ref, onOutside]);
};

// in App:
// const filtersRef = useRef(null);
// useOutsideClick(filtersRef, () => setOpen(false));`,
    hints: ['`element.contains(node)` is true for the element itself and for anything inside it. A custom hook can take a ref from the component that calls it, and that ref tells the hook which element counts as inside.'],
    approach: [
      'Declare `export const useOutsideClick = (ref, onOutside) => { ... }` with a `useEffect` inside.',
      'In the effect, name a `mousedown` handler that calls `onOutside()` when `ref.current && !ref.current.contains(event.target)`. Add it to `document`, and return a cleanup that removes it.',
      'In App, create a ref with `useRef(null)`, put it on the `div` around the button and the panel, and call `useOutsideClick(ref, () => setOpen(false))`.',
    ],
    verify: 'tests',
    estimatedMinutes: 9,
    suite: `${header('useOutsideClick')}
const toggle = () => fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
const isOpen = () => screen.queryByLabelText('In stock') !== null;

test('Filters opens the panel', () => {
  render(<App />);
  toggle();
  expect(isOpen()).toBe(true);
});

test('a press outside closes it', () => {
  render(<App />);
  toggle();
  fireEvent.mouseDown(screen.getByText('12 results'));
  expect(isOpen()).toBe(false);
});

test('a press inside leaves it open', () => {
  render(<App />);
  toggle();
  fireEvent.mouseDown(screen.getByLabelText('On sale'));
  expect(isOpen()).toBe(true);
});


const watchLiveListeners=(target,eventType)=>{const add=target.addEventListener,remove=target.removeEventListener,records=[];const capture=options=>typeof options==='boolean'?options:Boolean(options&&options.capture);const alive=row=>!row.removed&&!(row.options&&row.options.signal&&row.options.signal.aborted);target.addEventListener=function(type,listener,options){if(type===eventType&&!records.some(row=>alive(row)&&row.listener===listener&&row.capture===capture(options)))records.push({listener,options,capture:capture(options),removed:false});return add.call(this,type,listener,options);};target.removeEventListener=function(type,listener,options){if(type===eventType)records.forEach(row=>{if(row.listener===listener&&row.capture===capture(options))row.removed=true;});return remove.call(this,type,listener,options);};return {active:()=>records.filter(alive).length,registered:()=>records.length,restore:()=>{target.addEventListener=add;target.removeEventListener=remove;}};};

test('replacing onOutside uses the new callback without calling it during render',()=>{
 const seen=[],ref=React.createRef();const Probe=({callback})=>{useOutsideClick(ref,callback);return <section ref={ref}><span>inside</span></section>;};const view=render(<Probe callback={()=>seen.push('old')}/>);view.rerender(<Probe callback={()=>seen.push('new')}/>);expect(seen).toEqual([]);fireEvent.mouseDown(document.body);expect(seen).toEqual(['new']);
});
`,
  },
  {
    id: 'react-easy3-use-theme-guard',
    track: 'react',
    topic: 'react',
    level: 21,
    tier: 2,
    focus: ['custom-hook', 'useContext'],
    title: 'A useTheme hook with a guard',
    prompt: `\`Badge\` reads the theme with \`useContext(ThemeContext)\`. Rendered outside \`ThemeProvider\`, it gets \`null\` and shows "Theme: " with nothing after it, and nothing says why. Write and export \`useTheme()\`. It reads \`ThemeContext\`, throws \`new Error("useTheme must be used inside ThemeProvider")\` when the value is \`null\`, and returns the value otherwise. Use it in \`Badge\` in place of \`useContext\`. Return the actual current provider value rather than cloning it: two calls within one provider render see the same object, including its toggle function. The supplied provider starts at dark and keeps switching on every ordinary click. Nested providers and separate roots own independent state; parent renders retain that state and fresh providers start at dark. Both useTheme and a rendered Badge outside ThemeProvider must throw the authored Error so a React Error boundary can handle it. This exercise uses the supplied nonnull object provider value and null missing-provider default.`,
    starter: `import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark');
  const toggle = () => setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
};

// Write and export useTheme here.

export const Badge = () => {
  const value = useContext(ThemeContext);
  return <>
    <p>Theme: {value?.theme}</p>
    <button type="button" onClick={value?.toggle}>Switch theme</button>
  </>;
};

const App = () => (
  <ThemeProvider>
    <main>
      <h2>A useTheme hook with a guard</h2>
      <Badge />
    </main>
  </ThemeProvider>
);

export default App;
`,
    skeleton: `export const useTheme = () => {
  const value = /* read ThemeContext */;
  // no provider above: stop the render with the error the prompt names
  // a provider above: give its value to the caller
};

// in Badge: take theme and toggle from your hook, not from useContext`,
    hints: ['`useContext` returns the default from `createContext` when no provider sits above the component. Here the default is `null`, so a `null` value means the component was rendered in the wrong place. A hook may throw during render, and its message can name the mistake.'],
    approach: [
      'Declare `export const useTheme = () => { ... }` and call `useContext(ThemeContext)` inside it.',
      'If the value is `null`, throw the error with the exact message; otherwise return the value.',
      'In Badge, replace the `useContext` call with `const { theme, toggle } = useTheme()`.',
    ],
    verify: 'tests',
    estimatedMinutes: 7,
    suite: `${header('Badge, ThemeProvider, useTheme')}
const message = run => {
  try {
    run();
    return 'no error';
  } catch (error) {
    return error.message;
  }
};

test('the badge shows the theme and switches it', () => {
  const { container } = render(<App />);
  expect(container.querySelector('p').textContent).toBe('Theme: dark');
  fireEvent.click(screen.getByRole('button', { name: 'Switch theme' }));
  expect(container.querySelector('p').textContent).toBe('Theme: light');
});

test('useTheme returns the theme inside the provider', () => {
  const Probe = () => <output>{useTheme().theme}</output>;
  const { container } = render(<ThemeProvider><Probe /></ThemeProvider>);
  expect(container.textContent).toBe('dark');
});

test('useTheme outside the provider throws a clear error', () => {
  const Probe = () => <output>{message(() => useTheme())}</output>;
  const { container } = render(<Probe />);
  expect(container.textContent).toBe('useTheme must be used inside ThemeProvider');
});


test('the same provider returns the same current value to both hook calls',()=>{
 let same=false;const Probe=()=>{const first=useTheme(),second=useTheme();same=first===second;return <output>{first.theme}</output>;};render(<ThemeProvider><Probe/></ThemeProvider>);expect(same).toBe(true);
});
`,
  },
  {
    id: 'react-easy3-use-interval',
    track: 'react',
    topic: 'react',
    level: 21,
    tier: 2,
    focus: ['custom-hook', 'timers'],
    title: 'A useInterval hook',
    prompt: `Write and export \`useInterval(callback, delay)\`. It calls \`callback\` every \`delay\` milliseconds, and a \`delay\` of \`null\` runs no interval, which is how a caller pauses it. Start the interval in an effect that depends on \`delay\` alone, and clear it in the cleanup. Keep the latest \`callback\` in a ref, updated in an effect of its own, and call \`ref.current()\` on each tick: a new callback on every render then never restarts the timer. App counts up every 100 milliseconds, and Pause stops the count. A valid delay is null or an integer from 1 to 10000 milliseconds. A positive delay change clears the previous interval and starts a fresh period; keeping the same delay or changing only the callback preserves its next deadline. Both normal and layout effects may remember the latest committed callback. A null delay owns no interval, including on the first render. Each hook owns its timer lifecycle; unmounting clears it without affecting another hook. App starts at zero and advances once per 100ms while running; Resume starts a fresh period and retains the count. This browser-only exercise tests timer scheduling and cleanup, not physical clock precision.`,
    starter: `import React, { useEffect, useRef, useState } from 'react';

// Write and export useInterval here.

const App = () => {
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(true);

  return <main>
    <h2>A useInterval hook</h2>
    <p>{count}</p>
    <button type="button" onClick={() => setRunning((previous) => !previous)}>{running ? 'Pause' : 'Resume'}</button>
  </main>;
};

export default App;
`,
    skeleton: `export const useInterval = (callback, delay) => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    // remember the latest callback
  });

  useEffect(() => {
    if (delay === null) return;
    // start an interval that calls callbackRef.current(), and clear it in the cleanup
  }, [delay]);
};

// in App: useInterval(() => setCount((previous) => previous + 1), running ? 100 : null);`,
    hints: ['An effect whose dependencies change runs its cleanup and starts again. If the interval effect depended on `callback`, the new function from each render would clear the timer and start it over, and a component that renders more often than `delay` would never see a tick.'],
    approach: [
      'In the hook, create `const callbackRef = useRef(callback)` and an effect with no dependency array that sets `callbackRef.current = callback`.',
      'In a second effect with `[delay]`, return early when `delay` is `null`. Otherwise start `setInterval(() => callbackRef.current(), delay)` and return `() => clearInterval(id)`.',
      'In App, call `useInterval(() => setCount((previous) => previous + 1), running ? 100 : null)`.',
    ],
    verify: 'tests',
    estimatedMinutes: 9,
    suite: `${header('useInterval')}
const count = container => Number(container.querySelector('p').textContent);
const wait = ms => act(() => new Promise(resolve => setTimeout(resolve, ms)));

test('counts up while it runs', async () => {
  const { container } = render(<App />);
  await waitFor(() => expect(count(container) >= 2).toBe(true), { timeout: 1000 });
});

test('Pause stops the count', async () => {
  const { container } = render(<App />);
  await waitFor(() => expect(count(container) >= 1).toBe(true), { timeout: 1000 });
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  const paused = count(container);
  await wait(350);
  expect(count(container)).toBe(paused);
});

test('Resume carries on from the paused count', async () => {
  const { container } = render(<App />);
  await waitFor(() => expect(count(container) >= 1).toBe(true), { timeout: 1000 });
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  const paused = count(container);
  fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
  await waitFor(() => expect(count(container) > paused).toBe(true), { timeout: 1000 });
});

const withClock = async (body) => {
  const hosts = typeof window !== 'undefined' && window !== globalThis ? [globalThis, window] : [globalThis];
  const names = ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'];
  const real = hosts.map(host => names.map(name => host[name]));
  const realNow = Date.now;
  const epoch = realNow();
  const timers = new Map();
  let now = 0;
  let serial = 0;
  // Ids far above a real timer's, so a component that clears one after the
  // case has ended clears nothing else.
  const start = (callback, ms, args, repeat) => {
    serial += 1;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(1000000000 + serial, { at: now + delay, order: serial, every: repeat ? Math.max(1, delay) : 0, callback, args });
    return 1000000000 + serial;
  };
  const stop = id => { timers.delete(id); };
  const fake = {
    setTimeout: (callback, ms, ...args) => start(callback, ms, args, false),
    clearTimeout: stop,
    setInterval: (callback, ms, ...args) => start(callback, ms, args, true),
    clearInterval: stop,
  };
  hosts.forEach(host => names.forEach(name => { host[name] = fake[name]; }));
  Date.now = () => epoch + now;
  const clock = {
    now: () => now,
    active: () => timers.size,
    tick: async ms => {
      const end = now + ms;
      for (;;) {
        let id = null;
        let due = null;
        for (const [key, timer] of timers) {
          if (timer.at <= end && (!due || timer.at < due.at || (timer.at === due.at && timer.order < due.order))) {
            id = key;
            due = timer;
          }
        }
        if (!due) break;
        now = due.at;
        if (due.every) {
          serial += 1;
          due.at += due.every;
          due.order = serial;
        } else {
          timers.delete(id);
        }
        await act(async () => { if (typeof due.callback === 'function') due.callback(...due.args); });
      }
      now = end;
    },
  };
  try {
    await body(clock);
  } finally {
    hosts.forEach((host, index) => names.forEach((name, n) => { host[name] = real[index][n]; }));
    Date.now = realNow;
  }
};

test('the hook honors a supplied 37ms delay exactly',()=>withClock(async clock=>{
 const seen=[],Probe=()=>{useInterval(()=>seen.push(clock.now()),37);return null;};const view=render(<Probe/>);await clock.tick(36);expect(seen).toEqual([]);await clock.tick(1);expect(seen).toEqual([37]);view.unmount();expect(clock.active()).toBe(0);
}));
`,
  },

  /* ── abort ────────────────────────────────────────────────────────── */
  {
    id: 'react-easy3-slow-request-timeout',
    track: 'react',
    topic: 'react',
    level: 13,
    tier: 2,
    focus: ['abort', 'timers'],
    title: 'Give up on a slow request',
    prompt: "\"Load\" fetches `/api/users/1` and greets the user by name. When the server takes longer than 300 milliseconds, give up. Create an `AbortController` for each load, pass its `signal` to `fetch`, and start a `setTimeout` that calls `abort()` after 300 milliseconds. The aborted request rejects with an `AbortError`: show \"The server is taking too long\" for it, and keep \"Could not load the user\" for any other error. Clear the timeout once the request has finished, so a load that answered in time is never aborted afterwards. Start with an empty status paragraph. Each checked Load begins after the previous load has settled, targets exactly /api/users/1, and owns its own controller and timeout. Keep Loading… through 299 ms, then abort at the full 300 ms boundary if the response or JSON body is still pending. A successful ordinary user record has a plain name up to 2000 UTF-16 code units, including empty or literal markup text; greet exactly Hello, followed by a space and that name. Success, a network/JSON failure or timeout leaves no pending timer for that load. Parent re-renders do not restart the deadline or make another request. The fixture uses successful HTTP replies or Error/DOMException rejections. A controlled clock verifies boundaries; real browser scheduling may run later.",
    starter: `import React, { useState } from 'react';

const App = () => {
  const [status, setStatus] = useState('');

  const load = async () => {
    setStatus('Loading…');
    try {
      const response = await fetch('/api/users/1');
      const user = await response.json();
      setStatus('Hello, ' + user.name);
    } catch (error) {
      setStatus('Could not load the user');
    }
  };

  return <main>
    <h2>Give up on a slow request</h2>
    <button type="button" onClick={load}>Load</button>
    <p>{status}</p>
  </main>;
};

export default App;
`,
    skeleton: `const load = async () => {
  setStatus('Loading…');
  const controller = new AbortController();
  const timer = setTimeout(() => /* abort the request */, 300);
  try {
    const response = await fetch('/api/users/1', { signal: controller.signal });
    // read the user and greet them
  } catch (error) {
    // an AbortError means the timeout fired
  } finally {
    clearTimeout(timer);
  }
};`,
    hints: ['A timeout and an `AbortController` work as a pair: the timeout calls `controller.abort()`, and the `fetch` that got `controller.signal` rejects at once with an error named "AbortError". `clearTimeout` stops a timeout that has not fired yet.'],
    approach: [
      'At the start of `load`, create a new `AbortController` and start `setTimeout(() => controller.abort(), 300)`, keeping its id.',
      'Pass `{ signal: controller.signal }` to `fetch`, and call `clearTimeout` with the id in a `finally` once the request has finished.',
      'In the `catch`, show "The server is taking too long" when `error.name` is "AbortError", and "Could not load the user" otherwise.',
    ],
    verify: 'tests',
    estimatedMinutes: 9,
    suite: `${header()}${FAKE_FETCH}
const load = () => fireEvent.click(screen.getByRole('button', { name: 'Load' }));
const status = container => container.querySelector('p').textContent;
const wait = ms => act(() => new Promise(resolve => setTimeout(resolve, ms)));

test('a quick answer greets the user', () => withFetch(async calls => {
  const { container } = render(<App />);
  load();
  await act(async () => { calls[0].respond({ name: 'Ada' }); });
  expect(status(container)).toBe('Hello, Ada');
}));

test('the request carries a signal', () => withFetch(async calls => {
  render(<App />);
  load();
  expect(calls[0].signal).toBeTruthy();
  expect(calls[0].signal.aborted).toBe(false);
}));

test('a slow request gives up after the wait', () => withFetch(async calls => {
  const { container } = render(<App />);
  load();
  await wait(350);
  expect(calls[0].signal.aborted).toBe(true);
  expect(status(container)).toBe('The server is taking too long');
}));


const withStepClock = async (body) => {
  const hosts = typeof window !== 'undefined' && window !== globalThis ? [globalThis, window] : [globalThis];
  const names = ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'];
  const real = hosts.map(host => names.map(name => host[name]));
  const realNow = Date.now;
  const epoch = realNow();
  const timers = new Map();
  let now = 0;
  let serial = 0;
  // Ids far above a real timer's, so a component that clears one after the
  // case has ended clears nothing else.
  const start = (callback, ms, args, repeat) => {
    serial += 1;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(1000000000 + serial, { at: now + delay, order: serial, every: repeat ? Math.max(1, delay) : 0, callback, args });
    return 1000000000 + serial;
  };
  const stop = id => { timers.delete(id); };
  const fake = {
    setTimeout: (callback, ms, ...args) => start(callback, ms, args, false),
    clearTimeout: stop,
    setInterval: (callback, ms, ...args) => start(callback, ms, args, true),
    clearInterval: stop,
  };
  hosts.forEach(host => names.forEach(name => { host[name] = fake[name]; }));
  Date.now = () => epoch + now;
  const clock = {
    pending: () => timers.size,
    tick: async ms => {
      const end = now + ms;
      for (;;) {
        let id = null;
        let due = null;
        for (const [key, timer] of timers) {
          if (timer.at <= end && (!due || timer.at < due.at || (timer.at === due.at && timer.order < due.order))) {
            id = key;
            due = timer;
          }
        }
        if (!due) break;
        now = due.at;
        if (due.every) {
          serial += 1;
          due.at += due.every;
          due.order = serial;
        } else {
          timers.delete(id);
        }
        await act(async () => { if (typeof due.callback === 'function') due.callback(...due.args); });
      }
      now = end;
    },
  };
  try {
    await body(clock);
  } finally {
    hosts.forEach((host, index) => names.forEach((name, n) => { host[name] = real[index][n]; }));
    Date.now = realNow;
  }
};


const withPhaseResponses=async body=>{const real=globalThis.fetch,calls=[];globalThis.fetch=(url,options={})=>new Promise((resolve,reject)=>{const signal=options.signal;let release,rejectBody,bodyPromise,bodyReady=false,value;const aborted=()=>{const e=new Error('Aborted');e.name='AbortError';return e;};const json=()=>{if(!bodyPromise)bodyPromise=new Promise((yes,no)=>{release=yes;rejectBody=no;if(signal?.aborted)no(aborted());else if(bodyReady)yes(value);});return bodyPromise;};calls.push({url:String(url),signal,headers:(status=200)=>resolve({ok:status>=200&&status<300,status,json}),body:data=>{bodyReady=true;value=data;release?.(data);},badJSON:()=>rejectBody?.(new SyntaxError('Bad JSON')),fail:error=>reject(error||new TypeError('Offline'))});const abort=()=>{const e=aborted();reject(e);rejectBody?.(e);};if(signal?.aborted)abort();else signal?.addEventListener('abort',abort);});try{await body(calls);}finally{globalThis.fetch=real;}};
const phaseHeaders=async(call,status=200)=>{await act(async()=>call.headers(status));};
const phaseBody=async(call,data)=>{await act(async()=>call.body(data));};
const phaseDone=async(call,data,status=200)=>{await phaseHeaders(call,status);await phaseBody(call,data);};

test('a pending request keeps Loading through299ms and times out at300ms',()=>withStepClock(async clock=>withFetch(async calls=>{const root=render(<App/>);load();expect(calls[0].url).toBe('/api/users/1');await clock.tick(299);expect(calls[0].signal.aborted).toBe(false);expect(status(root.container)).toBe('Loading…');await clock.tick(1);expect(calls[0].signal.aborted).toBe(true);expect(status(root.container)).toBe('The server is taking too long');expect(clock.pending()).toBe(0);root.unmount();})));

`,
  },
  {
    id: 'react-easy3-one-stop-two-requests',
    track: 'react',
    topic: 'react',
    level: 13,
    tier: 2,
    focus: ['abort', 'fetch'],
    title: 'One Stop for two requests',
    prompt: "\"Load\" asks for a user and their posts at once, `/api/users/1` and `/api/posts?userId=1`, and shows \"Leanne Graham, 3 posts\" when both arrive. \"Stop\" should cancel both. Create one `AbortController` for each load, keep it in a ref, pass the same `signal` to both `fetch` calls, and call `abort()` from Stop: one signal cancels every request that carries it. Show \"Stopped\" when the error is an `AbortError`, and keep \"Could not load\" for anything else. Keep one status paragraph, initially empty. Every Load starts both requests together and waits for both full JSON bodies. The user has a plain string name up to 2000 UTF-16 code units, and posts is a dense read-only array of at most 100 records; count every record, including zero. Render the exact literal format name + ', ' + count + ' posts'. Check response.ok before parsing; HTTP, network or JSON failure shows Could not load and aborts any unfinished request in the pair. Each new Load aborts and supersedes the previous pair; only its current controller may update the status, even if older parsed work is already queued. Stop with no pending work does not change the terminal status. Keep both buttons available. Ordinary parent re-renders do not request again. Unmount aborts and invalidates its pair; independent or fresh instances start empty with their own controller. Development Strict Mode may repeat cleanup/setup.",
    starter: `import React, { useEffect, useRef, useState } from 'react';

const App = () => {
  const [status, setStatus] = useState('');

  const load = async () => {
    setStatus('Loading…');
    try {
      const [user, posts] = await Promise.all([
        fetch('/api/users/1').then((response) => response.json()),
        fetch('/api/posts?userId=1').then((response) => response.json()),
      ]);
      setStatus(user.name + ', ' + posts.length + ' posts');
    } catch (error) {
      setStatus('Could not load');
    }
  };

  const stop = () => {
  };

  return <main>
    <h2>One Stop for two requests</h2>
    <button type="button" onClick={load}>Load</button>
    <button type="button" onClick={stop}>Stop</button>
    <p>{status}</p>
  </main>;
};

export default App;
`,
    skeleton: `const controllerRef = useRef(null);
useEffect(() => () => {
  const previous = controllerRef.current;
  controllerRef.current = null;
  previous?.abort();
}, []);

const load = async () => {
  // Abort the old pair before replacing its controller.
  const controller = new AbortController();
  controllerRef.current = controller;
  // Start both requests with this signal. Check response.ok and await JSON.
  // Only this current controller may commit the status.
};
const stop = () => { controllerRef.current?.abort(); };`,
    hints: ["Share one signal between both fetches. Only the current controller may commit; abort the remaining pair on failure and invalidate ownership during cleanup."],
    approach: [
      "Keep the current pair controller in a ref and abort it before starting another Load.",
      "Start both fetches with its shared signal, check response.ok, and parse both JSON bodies with Promise.all.",
      "Commit the exact name/count only if this controller is still current; classify cancellation and abort the unfinished pair on failure.",
      "Cleanup clears current ownership before aborting; Stop simply aborts the current pair."
],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `${header()}${FAKE_FETCH}
const press = label => fireEvent.click(screen.getByRole('button', { name: label }));
const status = container => container.querySelector('p').textContent;
const forUrl = (calls, url) => calls.find(call => call.url === url);

test('both answers show together', () => withFetch(async calls => {
  const { container } = render(<App />);
  press('Load');
  await act(async () => {
    forUrl(calls, '/api/users/1').respond({ name: 'Ada' });
    forUrl(calls, '/api/posts?userId=1').respond([{ id: 1 }, { id: 2 }, { id: 3 }]);
  });
  expect(status(container)).toBe('Ada, 3 posts');
}));

test('both requests carry one signal', () => withFetch(async calls => {
  render(<App />);
  press('Load');
  expect(calls.length).toBe(2);
  expect(calls[0].signal).toBeTruthy();
  expect(calls[0].signal).toBe(calls[1].signal);
}));

test('Stop cancels both and shows Stopped', () => withFetch(async calls => {
  const { container } = render(<App />);
  press('Load');
  await act(async () => { press('Stop'); });
  expect(calls[0].signal.aborted).toBe(true);
  expect(calls[1].signal.aborted).toBe(true);
  expect(status(container)).toBe('Stopped');
}));

const withPhaseResponses=async body=>{const real=globalThis.fetch,calls=[];globalThis.fetch=(url,options={})=>new Promise((resolve,reject)=>{const signal=options.signal;let release,rejectBody,bodyPromise,bodyReady=false,value;const aborted=()=>{const e=new Error('Aborted');e.name='AbortError';return e;};const json=()=>{if(!bodyPromise)bodyPromise=new Promise((yes,no)=>{release=yes;rejectBody=no;if(signal?.aborted)no(aborted());else if(bodyReady)yes(value);});return bodyPromise;};calls.push({url:String(url),signal,headers:(status=200)=>resolve({ok:status>=200&&status<300,status,json}),body:data=>{bodyReady=true;value=data;release?.(data);},badJSON:()=>rejectBody?.(new SyntaxError('Bad JSON')),fail:error=>reject(error||new TypeError('Offline'))});const abort=()=>{const e=aborted();reject(e);rejectBody?.(e);};if(signal?.aborted)abort();else signal?.addEventListener('abort',abort);});try{await body(calls);}finally{globalThis.fetch=real;}};
const phaseHeaders=async(call,status=200)=>{await act(async()=>call.headers(status));};
const phaseBody=async(call,data)=>{await act(async()=>call.body(data));};
const phaseDone=async(call,data,status=200)=>{await phaseHeaders(call,status);await phaseBody(call,data);};

test('zero returned posts are counted with the actual user name',()=>withFetch(async calls=>{const root=render(<App/>);press('Load');await act(async()=>{forUrl(calls,'/api/users/1').respond({name:'Grace'});forUrl(calls,'/api/posts?userId=1').respond([]);});expect(status(root.container)).toBe('Grace, 0 posts');}));

`,
  },
  {
    id: 'react-easy3-listeners-one-abort',
    track: 'react',
    topic: 'react',
    level: 13,
    tier: 2,
    focus: ['abort', 'effect-cleanup'],
    title: 'Remove listeners with one abort',
    prompt: "The status line shows which device you used last: \"Last input: keyboard\" after a key press anywhere in the window, and \"Last input: mouse\" after the mouse moves. Add both listeners to `window` in one effect that runs once, and give each of them the options `{ signal: controller.signal }` from a single `AbortController`. The effect's cleanup is then one call, `controller.abort()`, which removes both listeners without a `removeEventListener` for each. Initially the paragraph reads Last input: none. Every keydown counts, including keys other than the sample a or Enter and events bubbling from a focused page element. Repeated mixed keydown/mousemove events always show the latest device. Ordinary parent re-renders preserve exactly the same two registrations and their shared signal. Each independent or fresh instance has its own controller and initial none state; the same window event updates every mounted instance. Unmount aborts only that instance's signal and removes its actual callbacks. One setup refers to an ordinary mounted lifetime; development Strict Mode may repeat setup/cleanup.",
    starter: `import React, { useEffect, useState } from 'react';

const App = () => {
  const [device, setDevice] = useState('none');

  return <main>
    <h2>Remove listeners with one abort</h2>
    <p>Last input: {device}</p>
  </main>;
};

export default App;
`,
    skeleton: `useEffect(() => {
  const controller = new AbortController();
  window.addEventListener('keydown', () => setDevice('keyboard'), { signal: controller.signal });
  // the same for mousemove
  return () => /* one call removes both */;
}, []);`,
    hints: ['`addEventListener` takes an options object as its third argument. A listener added with a `signal` goes away when that signal aborts, and any number of listeners can share one signal.'],
    approach: [
      'In a `useEffect` with an empty dependency array, create `const controller = new AbortController()`.',
      'Add a `keydown` listener that sets "keyboard" and a `mousemove` listener that sets "mouse" to `window`, each with `{ signal: controller.signal }` as the third argument.',
      'Return `() => controller.abort()` from the effect.',
    ],
    verify: 'tests',
    estimatedMinutes: 7,
    suite: `${header()}
const line = container => container.querySelector('p').textContent;
// Records the keydown and mousemove listeners added to window, with their options.
const watchWindowListeners = () => {
  const realAdd = window.addEventListener;
  const added = [];
  window.addEventListener = function (type, listener, options) {
    if (type === 'keydown' || type === 'mousemove') added.push({ type, options });
    return realAdd.call(this, type, listener, options);
  };
  added.restore = () => { window.addEventListener = realAdd; };
  return added;
};

test('a key press shows keyboard', () => {
  const { container } = render(<App />);
  fireEvent.keyDown(window, { key: 'a' });
  expect(line(container)).toBe('Last input: keyboard');
});

test('a mouse move shows mouse', () => {
  const { container } = render(<App />);
  fireEvent.keyDown(window, { key: 'a' });
  fireEvent.mouseMove(window);
  expect(line(container)).toBe('Last input: mouse');
});

test('both listeners share one signal', () => {
  const added = watchWindowListeners();
  try {
    render(<App />);
    expect(added.map(one => one.type).sort()).toEqual(['keydown', 'mousemove']);
    expect(Boolean(added[0].options && added[0].options.signal)).toBe(true);
    expect(added[0].options.signal).toBe(added[1].options.signal);
  } finally {
    added.restore();
  }
});

const traceInputListeners=()=>{const original=window.addEventListener,records=[];window.addEventListener=function(type,listener,options){if(type==='keydown'||type==='mousemove'){const row={type,signal:options?.signal,calls:0};records.push(row);return original.call(this,type,function(event){row.calls++;if(typeof listener==='function')return listener.call(this,event);return listener.handleEvent(event);},options);}return original.call(this,type,listener,options);};return{records,restore:()=>{window.addEventListener=original;}};};
test('a key bubbling from the page is keyboard input too',()=>{const root=render(<App/>),target=document.createElement('button');document.body.appendChild(target);try{fireEvent.mouseMove(window);expect(line(root.container)).toBe('Last input: mouse');fireEvent.keyDown(target,{key:'Escape'});expect(line(root.container)).toBe('Last input: keyboard');}finally{target.remove();}});

`,
  },

  /* ── pagination ───────────────────────────────────────────────────── */
  {
    id: 'react-easy3-results-line',
    track: 'react',
    topic: 'react',
    level: 23,
    tier: 1,
    focus: ['pagination', 'derived-state'],
    title: 'The results line',
    prompt: `Under the recipes, a line says which ones the page shows: "Showing 1 to 4 of 10 recipes" on the first page. Work both ends out from \`page\` while rendering. The first is \`(page - 1) * PAGE_SIZE + 1\`, and the last is \`page * PAGE_SIZE\`, but never more than the number of recipes. With no recipes at all, the line reads "No recipes". Disable Previous on the first page and Next on the last, and both when there are no recipes. \`page\` stays the only state. PAGE_SIZE is 4. Accept zero to 100 literal recipe names up to 500 characters, including duplicates; give these stateless read-only rows unique keys rather than using their repeated text. Every reachable page must show its exact slice and matching range. Same-length replacement props update the chosen page immediately; use fresh mounts for length changes. Parent renders retain the page, and separate or fresh pagers are independent. Never mutate the recipes.`,
    starter: `import React, { useState } from 'react';

const allRecipes = ['Pancakes', 'Omelette', 'Risotto', 'Chili', 'Ramen', 'Paella', 'Curry', 'Tacos', 'Gnocchi', 'Falafel'];
const PAGE_SIZE = 4;

const App = ({ recipes = allRecipes }) => {
  const [page, setPage] = useState(1);
  const start = (page - 1) * PAGE_SIZE;

  return <main>
    <h2>The results line</h2>
    <ul>
      {recipes.slice(start, start + PAGE_SIZE).map((recipe, index) => <li key={start + index}>{recipe}</li>)}
    </ul>
    <p>Showing 1 to 4 of 10 recipes</p>
    <button type="button" onClick={() => setPage((previous) => previous - 1)}>Previous</button>
    <button type="button" onClick={() => setPage((previous) => previous + 1)}>Next</button>
  </main>;
};

export default App;
`,
    skeleton: `const pageCount = Math.ceil(recipes.length / PAGE_SIZE);
const first = start + 1;
const last = /* page * PAGE_SIZE, but no more than recipes.length */;

// <p>{recipes.length === 0 ? 'No recipes' : 'Showing ' + first + ' to ' + last + ' of ' + recipes.length + ' recipes'}</p>
// <button type="button" disabled={page <= 1} ...>Previous</button>`,
    hints: [
      `People count results from 1 and arrays count from 0, so the first recipe on a page sits at index \`start\` and reads as number \`start + 1\`. \`Math.min(a, b)\` keeps the smaller of two numbers, which trims the last page. Repeated names still represent separate rows; a unique absolute position is suitable for these read-only text slots.`,
    ],
    approach: [
      `Work out \`first\` as \`start + 1\` and \`last\` as \`Math.min(page * PAGE_SIZE, recipes.length)\`.`,
      `Render "No recipes" when the list is empty, and the "Showing ... to ... of ... recipes" line otherwise.`,
      `Work out \`pageCount\` as \`Math.ceil(recipes.length / PAGE_SIZE)\`, then pass \`disabled={page <= 1}\` to Previous and \`disabled={page >= pageCount}\` to Next.`,
    ],
    verify: 'tests',
    estimatedMinutes: 7,
    suite: `import './fetchStub';
import React from 'react';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import App from './App';

const press = label => fireEvent.click(screen.getByRole('button', { name: label }));
const line = container => container.querySelector('p').textContent;

test('the first page shows 1 to 4', () => {
  const { container } = render(<App />);
  expect(line(container)).toBe('Showing 1 to 4 of 10 recipes');
});

test('the last page stops at the last recipe', () => {
  const { container } = render(<App />);
  press('Next');
  press('Next');
  expect(line(container)).toBe('Showing 9 to 10 of 10 recipes');
});

test('Previous is disabled on the first page and Next on the last', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Previous' }).disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(false);
  press('Next');
  press('Next');
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(true);
});


const auditRows=view=>[...view.container.querySelectorAll('li')].map(li=>li.textContent);
const auditButton=(view,label)=>within(view.container).getByRole('button',{name:label});
const auditClick=(view,label)=>fireEvent.click(auditButton(view,label));

test('the results line describes the actual rows',()=>{const recipes=Object.freeze(Array.from({length:13},(_,i)=>'Recipe '+i));const view=render(<App recipes={recipes}/>);for(let page=1;page<=4;page++){expect(auditRows(view)).toEqual(recipes.slice((page-1)*4,page*4));expect(view.container.querySelector('p').textContent).toBe('Showing '+((page-1)*4+1)+' to '+Math.min(page*4,recipes.length)+' of 13 recipes');if(page<4)auditClick(view,'Next');}expect(auditButton(view,'Next').disabled).toBe(true);});
`,
  },
  {
    id: 'react-easy3-rows-per-page',
    track: 'react',
    topic: 'react',
    level: 23,
    tier: 2,
    focus: ['pagination', 'slice'],
    title: 'Rows per page',
    prompt: `The list shows 23 orders one page at a time, and a "Rows per page" select offers 5, 10 and 20. Show the orders of the current page with \`orders.slice(start, start + rowsPerPage)\`, where \`start\` is \`(page - 1) * rowsPerPage\`. When the reader picks another size, go back to page 1: page 4 of five rows would point past the end once a page holds twenty. A select hands you its value as text, so turn it into a number before you store it. Accept zero to 100 literal order names up to 500 characters, including duplicates, with unique keys for these read-only rows. Empty input reads Page 1 of 1; disable Previous at page 1 and Next at the final page, including both for empty input. The supported sizes are exactly 5, 10 and 20. Every size change resets to page 1. Same-length replacement data updates the chosen page; use a fresh mount for length changes. Ordinary parent renders retain page and size; separate and fresh Apps have independent choices. Never mutate the input.`,
    starter: `import React, { useState } from 'react';

const allOrders = Array.from({ length: 23 }, (_, index) => 'Order ' + (index + 1));

const App = ({ orders = allOrders }) => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const pageCount = Math.max(1, Math.ceil(orders.length / rowsPerPage));

  return <main>
    <h2>Rows per page</h2>
    <label>Rows per page <select value={rowsPerPage}>
      <option value="5">5</option>
      <option value="10">10</option>
      <option value="20">20</option>
    </select></label>
    <ul>
      {orders.map((order, index) => <li key={index}>{order}</li>)}
    </ul>
    <p>Page {page} of {pageCount}</p>
    <button type="button" disabled={page === 1} onClick={() => setPage((previous) => previous - 1)}>Previous</button>
    <button type="button" disabled={page === pageCount} onClick={() => setPage((previous) => previous + 1)}>Next</button>
  </main>;
};

export default App;
`,
    skeleton: `const start = (page - 1) * rowsPerPage;
const visible = orders.slice(start, start + rowsPerPage);

const changeSize = (event) => {
  // store Number(event.target.value), and go back to page 1
};

// <select value={rowsPerPage} onChange={changeSize}>`,
    hints: [
      `Page 1 starts at index 0 and page 2 at index \`rowsPerPage\`. \`slice\` stops before its end index and never runs past the end of the array, so a short last page needs no special case. Use unique position keys for the stateless read-only rows when names repeat.`,
    ],
    approach: [
      `Work out \`start\` as \`(page - 1) * rowsPerPage\` and render \`orders.slice(start, start + rowsPerPage)\` instead of every order.`,
      `Give the select an \`onChange\` that calls \`setRowsPerPage(Number(event.target.value))\`.`,
      `In the same handler, call \`setPage(1)\`.`,
    ],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `import './fetchStub';
import React from 'react';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import App from './App';

const rows = container => [...container.querySelectorAll('li')].map(li => li.textContent);
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => 'Order ' + (from + index));
const press = label => fireEvent.click(screen.getByRole('button', { name: label }));
const pickSize = size => fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: size } });

test('five rows to start', () => {
  const { container } = render(<App />);
  expect(rows(container)).toEqual(range(1, 5));
});

test('Next shows the next five', () => {
  const { container } = render(<App />);
  press('Next');
  expect(rows(container)).toEqual(range(6, 10));
});

test('a new size goes back to page 1', () => {
  const { container } = render(<App />);
  press('Next');
  press('Next');
  pickSize('10');
  expect(rows(container)).toEqual(range(1, 10));
  expect(container.querySelector('p').textContent).toBe('Page 1 of 3');
});


const auditRows=view=>[...view.container.querySelectorAll('li')].map(li=>li.textContent);
const auditButton=(view,label)=>within(view.container).getByRole('button',{name:label});
const auditClick=(view,label)=>fireEvent.click(auditButton(view,label));

test('changing page size from a late page starts at the first current order',()=>{const orders=Object.freeze(Array.from({length:73},(_,i)=>'Order '+i));const view=render(<App orders={orders}/>);for(let i=0;i<8;i++)auditClick(view,'Next');fireEvent.change(within(view.container).getByRole('combobox',{name:'Rows per page'}),{target:{value:'20'}});expect(auditRows(view)).toEqual(orders.slice(0,20));expect(view.container.querySelector('p').textContent).toBe('Page 1 of 4');});
`,
  },
  {
    id: 'react-easy3-fetch-a-page',
    track: 'react',
    topic: 'react',
    level: 23,
    tier: 2,
    // The server cuts the page: the ladder ends on useEffect, not Array.slice.
    focus: ['useEffect', 'pagination'],
    title: 'Ask the server for one page',
    prompt: `The server hands out posts one page at a time. Whenever \`page\` changes, fetch \`/api/posts?_page=<page>&_limit=5\` in an effect and show the titles it sends back. The server never says how many pages there are, so a page that comes back with fewer than 5 posts is the last one: disable Next then. Disable Previous on page 1. Show Loading… in a status while a request is pending, clear the old rows, and disable Next until it succeeds. Previous remains usable above page 1, even while loading. Only the current page request may update the UI: ignore an older response or failure after navigation or unmount. An HTTP error, rejected JSON or network failure shows Could not load posts in an alert and a Try again button; retry the current page and clear the alert when retry starts. Use status and retry-attempt state alongside page/posts. Ordinary parent renders do not refetch. The relative endpoint and query values matter, not the order of its parameters. Responses contain zero to five posts with unique ids and literal single-line titles up to 500 characters; do not accumulate pages.`,
    starter: `import React, { useEffect, useState } from 'react';

const PAGE_SIZE = 5;

const App = () => {
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState([]);

  return <main>
    <h2>Ask the server for one page</h2>
    <ul>
      {posts.map((post) => <li key={post.id}>{post.title}</li>)}
    </ul>
    <p>Page {page}</p>
    <button type="button" onClick={() => setPage((previous) => previous - 1)}>Previous</button>
    <button type="button" onClick={() => setPage((previous) => previous + 1)}>Next</button>
  </main>;
};

export default App;
`,
    skeleton: `const [status, setStatus] = useState('loading');
const [attempt, setAttempt] = useState(0);
useEffect(() => {
  let current = true;
  setPosts([]);
  setStatus('loading');
  fetch('/api/posts?_page=' + page + '&_limit=' + PAGE_SIZE)
    .then(response => {
      if (!response.ok) throw new Error('Request failed');
      return response.json();
    })
    .then(data => {
      // If current, store data and mark ready.
    })
    .catch(() => {
      // If current, mark the error.
    });
  return () => { current = false; };
}, [page, attempt]);
// Render status/error/retry; Next needs ready status and a full page.`,
    hints: [
      `Keep page in the effect's dependencies. A retry counter lets Try again rerun the same page. Use a local current flag and clear it in cleanup before an older promise can update the next page.`,
      `fetch resolves even for HTTP errors: check response.ok before reading JSON, and catch network or JSON errors. Disable Next until a full page is ready; allow Previous above page 1.`,
    ],
    approach: [
      `Keep page, posts, status and a retry counter in state. Start one request after mounting or changing page/attempt; clear posts and mark loading.`,
      `Check response.ok before JSON. Only an effect whose current flag is still true may store data or an error. Cleanup clears the flag.`,
      `Display a loading status or an alert and Try again. Retry increments the counter; Previous changes page and Next requires a ready, full page.`,
    ],
    verify: 'tests',
    estimatedMinutes: 9,
    suite: `import './fetchStub';
import React from 'react';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import App from './App';

const withFetch = async (body) => {
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = (url, options = {}) => new Promise((resolve, reject) => {
    const signal = options.signal;
    calls.push({
      url: String(url),
      signal,
      respond: data => resolve({ ok: true, status: 200, json: () => Promise.resolve(data) }),
      fail: error => reject(error),
    });
    const abort = () => {
      const error = new Error('The operation was aborted.');
      error.name = 'AbortError';
      reject(error);
    };
    if (signal && signal.aborted) abort();
    else if (signal) signal.addEventListener('abort', abort);
  });
  try {
    await body(calls);
  } finally {
    globalThis.fetch = real;
  }
};

const posts = (from, count) => Array.from({ length: count }, (_, index) => ({ id: from + index, title: 'Post ' + (from + index) }));
const titles = container => [...container.querySelectorAll('li')].map(li => li.textContent);
const button = label => screen.getByRole('button', { name: label });

const checkPageUrl = (raw, page) => { const parts=String(raw).split('?'); expect(parts[0]).toBe('/api/posts'); const values=Object.fromEntries((parts[1]||'').split('&').map(pair=>pair.split('='))); expect(values._page).toBe(String(page)); expect(values._limit).toBe('5'); };

test('the first page is fetched when the page opens', () => withFetch(async calls => {
  const { container } = render(<App />);
  expect(calls.length).toBe(1); checkPageUrl(calls[0].url, 1);
  await act(async () => { calls[0].respond(posts(1, 5)); });
  expect(titles(container)).toEqual(['Post 1', 'Post 2', 'Post 3', 'Post 4', 'Post 5']);
}));

test('Next fetches the next page', () => withFetch(async calls => {
  const { container } = render(<App />);
  expect(calls.length).toBe(1);
  await act(async () => { calls[0].respond(posts(1, 5)); });
  fireEvent.click(button('Next'));
  expect(calls.length).toBe(2); checkPageUrl(calls[1].url, 2);
  await act(async () => { calls[1].respond(posts(6, 2)); });
  expect(titles(container)).toEqual(['Post 6', 'Post 7']);
}));

test('a short page disables Next', () => withFetch(async calls => {
  render(<App />);
  expect(calls.length).toBe(1);
  await act(async () => { calls[0].respond(posts(1, 5)); });
  fireEvent.click(button('Next'));
  await act(async () => { calls[1].respond(posts(6, 2)); });
  expect(button('Next').disabled).toBe(true);
  expect(button('Previous').disabled).toBe(false);
}));


const auditTransport = async body => {
 const original=globalThis.fetch,calls=[];
 globalThis.fetch=(url)=>new Promise((resolve,reject)=>calls.push({url:String(url),reply:(data,ok=true)=>resolve({ok,status:ok?200:503,json:()=>Promise.resolve(data)}),badJson:()=>resolve({ok:true,status:200,json:()=>Promise.reject(new SyntaxError('JSON'))}),fail:()=>reject(new TypeError('offline'))}));
 try{await body(calls);}finally{globalThis.fetch=original;}
};
const auditRows=view=>[...view.container.querySelectorAll('li')].map(li=>li.textContent);
const auditButton=(view,label)=>within(view.container).getByRole('button',{name:label});
const auditClick=(view,label)=>fireEvent.click(auditButton(view,label));
const auditData=(start,n)=>Array.from({length:n},(_,i)=>({id:start+i,title:i%2?' repeat ':'<post>& '+(start+i)+' '+('x'.repeat(i===0?450:0))}));
const auditReply=async(call,data,ok=true)=>{await act(async()=>{call.reply(data,ok);});};

const auditPageUrl=(raw,page)=>{const parts=String(raw).split('?');expect(parts[0]).toBe('/api/posts');const values=Object.fromEntries((parts[1]||'').split('&').map(pair=>pair.split('=')));expect(values._page).toBe(String(page));expect(values._limit).toBe('5');};

test('pages replace literal titles rather than accumulate them',()=>auditTransport(async calls=>{const view=render(<App/>);expect(within(view.container).getByRole('status').textContent).toBe('Loading…');const first=auditData(10,5),second=auditData(50,2);auditPageUrl(calls[0].url,1);await auditReply(calls[0],first);auditClick(view,'Next');auditPageUrl(calls[1].url,2);await auditReply(calls[1],second);expect(auditRows(view)).toEqual(second.map(x=>x.title));expect(auditButton(view,'Next').disabled).toBe(true);}));
`,
  },

  /* ── slice ────────────────────────────────────────────────────────── */
  {
    id: 'react-easy3-breadcrumbs',
    track: 'react',
    topic: 'react',
    level: 10,
    tier: 2,
    focus: ['slice', 'derived-state'],
    title: 'Breadcrumbs from a path',
    prompt: "Show the current `path` as breadcrumbs. For \"/docs/react/hooks\" the crumbs read \"docs\", \"react\" and \"hooks\". Every crumb but the last is a link to the path up to and including it, \"/docs\" and then \"/docs/react\", and the last is plain text. Split the path on \"/\", drop the empty parts that the leading slash and any trailing slash leave, and build each link from `parts.slice(0, index + 1)`. Work the crumbs out while rendering, so they follow when \"Go up\" shortens the path. The starter normalizes start once by dropping all empty slash-separated parts,including repeated/trailing slashes;root is '/'. start is an initial-only root-relative path,up to 100 segments and 2000 UTF16 units,whose nonempty segments contain only ASCII letters,digits,hyphens or underscores. No query,fragment,percent decoding or dot-segment resolution is needed. Every Go up removes one actual segment immediately,including from a trailing-slash start,and clamps at root;the native type-button is disabled there. Keep one Breadcrumb-named navigation landmark with an OL and exact literal segment labels. The last crumb is not a link,with an optional span/aria-current. Ordinary parent re-renders and later start prop changes preserve the current path;independent/fresh instances use their own initial start. No full-page navigation or link activation is required to perform Go up.",
    starter: `import React, { useState } from 'react';

const App = ({ start = '/docs/react/hooks' }) => {
  const [path, setPath] = useState(() => '/' + start.split('/').filter(Boolean).join('/'));

  const goUp = () => setPath((previous) => previous.slice(0, previous.lastIndexOf('/')) || '/');

  return <main>
    <h2>Breadcrumbs from a path</h2>
    <nav aria-label="Breadcrumb">
      <ol>
      </ol>
    </nav>
    <button type="button" onClick={goUp} disabled={path === '/'}>Go up</button>
  </main>;
};

export default App;
`,
    skeleton: `const parts = path.split('/').filter(/* keep the parts that are not empty */);

// {parts.map((part, index) => (
//   <li key={index}>
//     {index === parts.length - 1
//       ? part
//       : <a href={'/' + parts.slice(0, index + 1).join('/')}>{part}</a>}
//   </li>
// ))}`,
    hints: ['`"/docs/react".split("/")` gives `["", "docs", "react"]`: the leading slash leaves an empty string in front. `slice(0, n)` copies the first `n` parts, so the crumb at `index` needs `index + 1` of them.'],
    approach: [
      'Split `path` on "/" and filter out the empty strings to get `parts`.',
      'Map `parts` to list items. The last one renders its text; every other one renders an `<a>` whose `href` is "/" followed by `parts.slice(0, index + 1).join("/")`.',
      'Compute `parts` in the body of App rather than in state, so a new path gives new crumbs on the next render.',
    ],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `${header()}
const crumbs = container => [...container.querySelectorAll('li')].map(li => li.textContent);
const links = container => [...container.querySelectorAll('li a')].map(a => a.getAttribute('href'));

test('one crumb for each part of the path', () => {
  const { container } = render(<App />);
  expect(crumbs(container)).toEqual(['docs', 'react', 'hooks']);
});

test('each crumb but the last links to its own path', () => {
  const { container } = render(<App />);
  expect(links(container)).toEqual(['/docs', '/docs/react']);
  expect(container.querySelector('li:last-child a')).toBe(null);
});

test('Go up shortens the crumbs', () => {
  const { container } = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Go up' }));
  expect(crumbs(container)).toEqual(['docs', 'react']);
  expect(links(container)).toEqual(['/docs']);
});

test('the first Go up from a trailing slash removes a real segment',()=>{const {container}=render(<App start="/docs/react/"/>);fireEvent.click(screen.getByRole('button',{name:'Go up'}));expect(crumbs(container)).toEqual(['docs']);expect(links(container)).toEqual([]);});

`,
  },
  {
    id: 'react-easy3-read-more',
    track: 'react',
    topic: 'react',
    level: 9,
    tier: 1,
    focus: ['slice', 'conditional'],
    title: 'Read more',
    prompt: "A review longer than 60 characters starts folded: show `text.slice(0, 60)` followed by \"...\", with a \"Read more\" button under it. The button shows the whole review and turns into \"Show less\", which folds it again. A review of 60 characters or fewer shows in full, with no button at all. Use JavaScript string length and slice,which count UTF16 units,without trimming or parsing markup. text is a plain string up to 2000 units and may be empty. Keep exactly one paragraph with the current text,or its first 60 units plus the three literal dots while folded. A long review has exactly one native type-button control;short reviews have none. Every click toggles,including repeated clicks beyond two. When text changes on the same mounted component,render the new text while preserving the current open flag,even across a short review that temporarily has no button. Separate and fresh mounts start folded. No CSS or extra data API is required.",
    starter: `import React, { useState } from 'react';

const sampleReview = 'The boat left on time, the crew knew every reef by name, and we saw four turtles before lunch.';
const LIMIT = 60;

const App = ({ text = sampleReview }) => {
  const [open, setOpen] = useState(false);

  return <main>
    <h2>Read more</h2>
    <p>{text}</p>
  </main>;
};

export default App;
`,
    skeleton: `const long = text.length > LIMIT;
const shown = long && !open ? /* the first LIMIT characters and "..." */ : text;

// <p>{shown}</p>
// {long && <button type="button" onClick={...}>{open ? 'Show less' : 'Read more'}</button>}`,
    hints: ['`slice(0, n)` on a string returns its first `n` characters and leaves the string as it was. A button that should not exist stays out of the JSX: `{long && <button>...</button>}` renders nothing when `long` is false.'],
    approach: [
      'Work out `long` as `text.length > LIMIT`.',
      'Render `text.slice(0, LIMIT) + "..."` while the review is long and folded, and `text` otherwise.',
      'Render the button only when `long` is true. Its click flips `open`, and its label reads "Show less" while open and "Read more" while folded.',
    ],
    verify: 'tests',
    estimatedMinutes: 6,
    suite: `${header()}
const LONG = 'We booked two dives and the second was even better than the first. Bring a warm hood.';
const SHORT = 'Great trip.';
const text = container => container.querySelector('p').textContent;

test('a long review starts folded', () => {
  const { container } = render(<App text={LONG} />);
  expect(text(container)).toBe(LONG.slice(0, 60) + '...');
  expect(screen.getByRole('button').textContent).toBe('Read more');
});

test('Read more unfolds it and Show less folds it again', () => {
  const { container } = render(<App text={LONG} />);
  fireEvent.click(screen.getByRole('button', { name: 'Read more' }));
  expect(text(container)).toBe(LONG);
  fireEvent.click(screen.getByRole('button', { name: 'Show less' }));
  expect(text(container)).toBe(LONG.slice(0, 60) + '...');
});

test('a short review shows in full, with no button', () => {
  const { container } = render(<App text={SHORT} />);
  expect(text(container)).toBe(SHORT);
  expect(screen.queryByRole('button')).toBe(null);
});

test('new long text is rendered while the current open state is preserved',()=>{const {container,rerender}=render(<App text={LONG}/>);fireEvent.click(screen.getByRole('button'));const next='New review: '+LONG;rerender(<App text={next}/>);expect(text(container)).toBe(next);expect(screen.getByRole('button').textContent).toBe('Show less');});

`,
  },

  /* ── accessibility ────────────────────────────────────────────────── */
  {
    id: 'react-easy3-pressed-buttons',
    track: 'react',
    topic: 'react',
    level: 8,
    tier: 1,
    focus: ['accessibility', 'useState'],
    title: 'Buttons that say they are pressed',
    prompt: "Bold and Italic should switch their style on and off for the preview line, and a pressed button should say so. Give each button a state of its own and a click that flips it. Show that state with `aria-pressed`: `true` while the style is on and `false` while it is off. A screen reader announces the attribute as \"pressed\" or \"not pressed\", which a change of color cannot tell anyone. Keep the labels \"Bold\" and \"Italic\" as they are. Keep the Formatting-named toolbar with two native buttons of type button and the exact starter preview text. Initially both buttons are not pressed and both styles are normal. Each click changes only that button's state and matching preview style, including releasing Italic and repeated mixed clicks. Keep the starter inline styles: fontWeight bold/normal and fontStyle italic/normal. Ordinary parent re-renders preserve the current combination; simultaneous and fresh mounts are independent. No specific CSS class is required.",
    starter: `import React, { useState } from 'react';

const App = () => {
  const bold = false;
  const italic = false;

  return <main>
    <h2>Buttons that say they are pressed</h2>
    <div role="toolbar" aria-label="Formatting">
      <button type="button" className={bold ? 'on' : ''}>Bold</button>
      <button type="button" className={italic ? 'on' : ''}>Italic</button>
    </div>
    <p style={{ fontWeight: bold ? 'bold' : 'normal', fontStyle: italic ? 'italic' : 'normal' }}>The tide turns at noon.</p>
  </main>;
};

export default App;
`,
    skeleton: `const [bold, setBold] = useState(false);

// <button type="button" aria-pressed={bold} onClick={() => setBold((previous) => !previous)}>Bold</button>`,
    hints: ['React writes `aria-pressed={true}` as "true" and `aria-pressed={false}` as "false", the two values the attribute expects. To a screen reader, a button with `aria-pressed` is a toggle button.'],
    approach: [
      'Replace the two constants with `useState(false)` for `bold` and for `italic`.',
      'Give each button an `onClick` that flips its own state with the updater form.',
      'Add `aria-pressed={bold}` to Bold and `aria-pressed={italic}` to Italic.',
    ],
    verify: 'tests',
    estimatedMinutes: 6,
    suite: `${header()}
const button = name => screen.getByRole('button', { name });
const pressed = name => button(name).getAttribute('aria-pressed');
const preview = container => container.querySelector('p').style;

test('both start not pressed', () => {
  render(<App />);
  expect(pressed('Bold')).toBe('false');
  expect(pressed('Italic')).toBe('false');
});

test('Bold presses and releases', () => {
  const { container } = render(<App />);
  fireEvent.click(button('Bold'));
  expect(pressed('Bold')).toBe('true');
  expect(preview(container).fontWeight).toBe('bold');
  fireEvent.click(button('Bold'));
  expect(pressed('Bold')).toBe('false');
  expect(preview(container).fontWeight).toBe('normal');
});

test('the labels stay the same', () => {
  render(<App />);
  fireEvent.click(button('Italic'));
  expect(button('Italic').textContent).toBe('Italic');
});

test('Italic releases without changing Bold',()=>{const {container}=render(<App/>);fireEvent.click(button('Bold'));fireEvent.click(button('Italic'));fireEvent.click(button('Italic'));expect(pressed('Italic')).toBe('false');expect(pressed('Bold')).toBe('true');expect(preview(container).fontStyle).toBe('normal');expect(preview(container).fontWeight).toBe('bold');});

`,
  },
  {
    id: 'react-easy3-name-the-remove-buttons',
    track: 'react',
    topic: 'react',
    level: 22,
    tier: 1,
    focus: ['accessibility', 'splice'],
    title: 'Name the remove buttons',
    prompt: `Each song in the playlist has a "×" button, and a screen reader reads every one of them the same way, so nobody can tell which song a button removes. Give each button an \`aria-label\` of "Remove <title>"; the "×" stays as the text you see. Make the button remove its song: copy the playlist and call \`splice(index, 1)\` on the copy. Remove by position, because the same song can be on the list twice. songs is the initial snapshot for each mount; later parent renders retain the edited playlist. Accept zero to 100 songs with unique string ids or unique integer ids and nonblank single-line titles up to 500 characters. Preserve every literal title in its span and in the aria-label string ("Remove " plus title), including spaces and punctuation. Do not interpret title text as markup or trim it. Every remaining song must have its own visible × button, even after repeated removals at changing positions. Separate Apps and fresh mounts own their playlists. Equivalent immutable positional removal is accepted.`,
    starter: `import React, { useState } from 'react';

const startingSongs = [
  { id: 1, title: 'Intro' },
  { id: 2, title: 'Tidal' },
  { id: 3, title: 'Undertow' },
  { id: 4, title: 'Tidal' },
  { id: 5, title: 'Outro' },
];

const App = ({ songs = startingSongs }) => {
  const [playlist, setPlaylist] = useState(songs);

  const remove = (index) => {
  };

  return <main>
    <h2>Name the remove buttons</h2>
    <ol>
      {playlist.map((song, index) => (
        <li key={song.id}>
          <span>{song.title}</span>
          <button type="button" onClick={() => remove(index)}>×</button>
        </li>
      ))}
    </ol>
  </main>;
};

export default App;
`,
    skeleton: `const remove = (index) => {
  const next = [...playlist];
  // take out the one song at index
  setPlaylist(next);
};

// <button type="button" aria-label={/* "Remove " and the title */} onClick={() => remove(index)}>×</button>`,
    hints: ['A screen reader reads a button by its accessible name. By default that is the text inside it; `aria-label` replaces it, and the "×" still shows on screen.'],
    approach: [
      'Add `aria-label={"Remove " + song.title}` to the button.',
      'In `remove`, copy the playlist with `[...playlist]` and call `splice(index, 1)` on the copy.',
      'Store the copy with `setPlaylist`. Never call `splice` on `playlist` itself: it is the array in state, and at first it is the `songs` prop.',
    ],
    verify: 'tests',
    estimatedMinutes: 6,
    suite: `${header()}
const titles = container => [...container.querySelectorAll('li span')].map(span => span.textContent);

test('each button is named after its song', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Remove Undertow' }).textContent).toBe('×');
});

test('a button removes its own song', () => {
  const { container } = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Remove Undertow' }));
  expect(titles(container)).toEqual(['Intro', 'Tidal', 'Tidal', 'Outro']);
});

test('every song has a named button', () => {
  render(<App />);
  expect(screen.getAllByRole('button', { name: /^Remove / }).length).toBe(5);
});


test('literal titles name every remove button without silently trimming',()=>{const title='  <b>Long 🦈 title</b>  ',view=render(<App songs={[{id:'one',title}]}/>),button=view.container.querySelector('button');expect(button.getAttribute('aria-label')).toBe('Remove '+title);expect(button.textContent).toBe('×');expect(titles(view.container)).toEqual([title]);expect(view.container.querySelector('b')).toBeNull();fireEvent.click(button);expect(titles(view.container)).toEqual([]);});
`,
  },

  /* ── derived state ────────────────────────────────────────────────── */
  {
    id: 'react-easy3-characters-left',
    track: 'react',
    topic: 'react',
    level: 15,
    tier: 1,
    focus: ['derived-state', 'forms'],
    title: 'Characters left',
    prompt: `A post holds at most 80 UTF-16 code units (\`text.length\`). Under the text box, show "Characters left: <n>", or "Too long by <n>" once the text runs over. Disable Post while the text is empty or too long. Work all of it out from \`text\` while rendering: a count kept in a state of its own needs an update on every change, and one missed update leaves it wrong. For example, 🦈 uses two units. Text may contain line breaks and up to 2000 units; do not truncate or normalize it. Guard the submit handler too: an empty or over-limit draft must not add a post or clear the draft, even when the form is submitted directly. Valid submissions append the exact raw text in order, keep earlier rows and clear the draft. Whitespace-only text is allowed. Keep separate instances independent.`,
    starter: `import React, { useState } from 'react';

const LIMIT = 80;

const App = () => {
  const [text, setText] = useState('');
  const [posts, setPosts] = useState([]);

  const post = (event) => {
    event.preventDefault();
    setPosts((previous) => [...previous, text]);
    setText('');
  };

  return <main>
    <h2>Characters left</h2>
    <form onSubmit={post}>
      <label>Post <textarea value={text} onChange={(event) => setText(event.target.value)} /></label>
      <p>Characters left: 80</p>
      <button type="submit">Post</button>
    </form>
    <ul>
      {posts.map((one, index) => <li key={index}>{one}</li>)}
    </ul>
  </main>;
};

export default App;
`,
    skeleton: `const left = LIMIT - text.length;

// <p>{left >= 0 ? 'Characters left: ' + left : 'Too long by ' + -left}</p>
// <button type="submit" disabled={/* empty or too long */}>Post</button>

// In post, after preventDefault: ignore an empty or over-limit draft before appending or clearing it.`,
    hints: ['Anything you can work out from state during render is not state itself. `LIMIT - text.length` is right for whatever text is on screen, so there is nothing to keep in step.'],
    approach: [
      'Work out `left` as `LIMIT - text.length` in the body of App.',
      'Render "Characters left: <left>" when `left` is 0 or more, and "Too long by <-left>" when it is negative.',
      'Pass `disabled={text.length === 0 || left < 0}` to the Post button. In `post`, return straight after `preventDefault()` when that same condition holds, so a form submitted directly adds no post and keeps the draft.',
    ],
    verify: 'tests',
    estimatedMinutes: 6,
    suite: `${header()}
const type = value => fireEvent.change(screen.getByLabelText('Post'), { target: { value } });
const line = container => container.querySelector('p').textContent;
const postButton = () => screen.getByRole('button', { name: 'Post' });

test('the count goes down as you type', () => {
  const { container } = render(<App />);
  type('Hello');
  expect(line(container)).toBe('Characters left: 75');
});

test('over the limit it says by how much, and Post is disabled', () => {
  const { container } = render(<App />);
  type('x'.repeat(83));
  expect(line(container)).toBe('Too long by 3');
  expect(postButton().disabled).toBe(true);
});

test('an empty post cannot be sent', () => {
  render(<App />);
  expect(postButton().disabled).toBe(true);
});

test('an emoji uses two UTF-16 units in the counter',()=>{
 const view=render(<App/>);type('🦈');expect(line(view.container)).toBe('Characters left: 78');expect(postButton().disabled).toBe(false);
});`,
  },

  /* ── splice ───────────────────────────────────────────────────────── */
  {
    id: 'react-easy3-undo-remove',
    track: 'react',
    topic: 'react',
    level: 22,
    tier: 2,
    focus: ['splice', 'useState'],
    title: 'Undo a removal',
    prompt: `Removing a task shows an "Undo" button. Undo puts the task back at the position it came from, and the button goes away. When a task is removed, remember it and its index in state. For Undo, copy the list and call \`splice(index, 0, task)\` on the copy, which inserts without removing anything. Only the latest removal can be undone. initialTasks is the initial snapshot for each mount: zero to 100 tasks with unique string ids or unique integer ids and literal single-line text up to 500 characters. Remove the current clicked position, even when texts repeat. Restore the entire task without trimming or changing its text, including at positions beyond the starter list. A second removal replaces the pending undo; undoing it does not reveal an older undo. Parent renders retain edits and undo memory, while separate Apps and fresh mounts are independent. Never mutate the supplied array or its objects. Copied splice is the demonstrated insertion; equivalent immutable outcomes are accepted.`,
    starter: `import React, { useState } from 'react';

const startingTasks = [
  { id: 1, text: 'Check the tanks' },
  { id: 2, text: 'Pack the fins' },
  { id: 3, text: 'Book the boat' },
  { id: 4, text: 'Charge the torch' },
];

const App = ({ initialTasks = startingTasks }) => {
  const [tasks, setTasks] = useState(initialTasks);

  const remove = (index) => {
    setTasks(tasks.filter((_, position) => position !== index));
  };

  return <main>
    <h2>Undo a removal</h2>
    <ul>
      {tasks.map((task, index) => (
        <li key={task.id}>
          <span>{task.text}</span>
          <button type="button" onClick={() => remove(index)}>Remove</button>
        </li>
      ))}
    </ul>
  </main>;
};

export default App;
`,
    skeleton: `const [removed, setRemoved] = useState(null);

const remove = (index) => {
  setRemoved({ task: tasks[index], index });
  setTasks(tasks.filter((_, position) => position !== index));
};

const undo = () => {
  const next = [...tasks];
  // put removed.task back at removed.index
  setTasks(next);
  setRemoved(null);
};

// {removed && <button type="button" onClick={undo}>Undo</button>}`,
    hints: [
      `\`splice(index, 0, item)\` removes nothing and inserts \`item\` before the element now at \`index\`. An index equal to the length inserts at the end, which is where a removed last task came from.`,
    ],
    approach: [
      `Add \`const [removed, setRemoved] = useState(null)\`, and in \`remove\` store \`{ task: tasks[index], index }\` as well as filtering the task out.`,
      `Write \`undo\`: copy \`tasks\`, call \`splice(removed.index, 0, removed.task)\` on the copy, store the copy, and set \`removed\` back to \`null\`.`,
      `Render the Undo button only while \`removed\` holds something.`,
    ],
    verify: 'tests',
    estimatedMinutes: 9,
    suite: `${header()}
const texts = container => [...container.querySelectorAll('li span')].map(span => span.textContent);
const removeTask = text => {
  const row = screen.getByText(text).closest('li');
  fireEvent.click(within(row).getByRole('button', { name: 'Remove' }));
};
const undo = () => fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
const ALL = ['Check the tanks', 'Pack the fins', 'Book the boat', 'Charge the torch'];

test('removing a task offers Undo', () => {
  const { container } = render(<App />);
  removeTask('Pack the fins');
  expect(texts(container)).toEqual(['Check the tanks', 'Book the boat', 'Charge the torch']);
  expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy();
});

test('Undo puts the task back where it was', () => {
  const { container } = render(<App />);
  removeTask('Pack the fins');
  undo();
  expect(texts(container)).toEqual(ALL);
  expect(screen.queryByRole('button', { name: 'Undo' })).toBe(null);
});

test('Undo brings the last task back to the end', () => {
  const { container } = render(<App />);
  removeTask('Charge the torch');
  undo();
  expect(texts(container)).toEqual(ALL);
});


test('Undo restores the exact long literal task at an index beyond three',()=>{const items=Array.from({length:12},(_,i)=>({id:'id-'+i,text:'  Task '+i+' 🦈  '})),view=render(<App initialTasks={items}/>);fireEvent.click(view.container.querySelectorAll('li button')[9]);fireEvent.click(within(view.container).getByRole('button',{name:'Undo'}));expect(texts(view.container)).toEqual(items.map(task=>task.text));expect(within(view.container).queryByRole('button',{name:'Undo'})).toBeNull();});
`,
  },
  {
    id: 'react-easy3-split-a-line',
    track: 'react',
    topic: 'react',
    level: 22,
    tier: 2,
    focus: ['splice', 'split'],
    title: 'Split a line in place',
    prompt: `Some lines on the shopping list hold more than one thing, such as "Eggs and milk". Every line that contains " and " has a Split button, which replaces the line with its parts in the same place: "Eggs", then "milk". You can get the parts with \`split(" and ")\`, copy the list, and call \`splice(index, 1, ...parts)\` on the copy. That one call removes the line and inserts every part where it stood. A sequence of ordered splice insertions on a copy, or equivalent immutable replacement, is also valid. Match only the exact case-sensitive delimiter " and "; do not trim or otherwise normalize the parts. Keep empty pieces as individual list lines. items is an initial snapshot of zero to 100 single-line strings up to 500 characters; duplicates and literal markup text are allowed. Any line without the exact delimiter has no Split button. Parent renders retain edits, while separate and fresh Apps keep independent lists. Never change the supplied array.`,
    starter: `import React, { useState } from 'react';

const startingList = ['Eggs and milk', 'Bread', 'Rice and beans', 'Tea'];

const App = ({ items = startingList }) => {
  const [list, setList] = useState(items);

  const splitLine = (index) => {
  };

  return <main>
    <h2>Split a line in place</h2>
    <ul>
      {list.map((item, index) => (
        <li key={index}>
          <span>{item}</span>
          {item.includes(' and ') && <button type="button" onClick={() => splitLine(index)}>Split</button>}
        </li>
      ))}
    </ul>
  </main>;
};

export default App;
`,
    skeleton: `const splitLine = (index) => {
  const parts = list[index].split(' and ');
  const next = [...list];
  // replace the one line at index with every part
  setList(next);
};`,
    hints: ['`splice(start, deleteCount, ...items)` removes `deleteCount` elements and inserts every item in their place, in order. Spread the parts into the call; passed as one array, they would go in as a single element.'],
    approach: [
      'Split the line at `index` with `split(" and ")` to get its parts.',
      'Copy the list with `[...list]` and call `splice(index, 1, ...parts)` on the copy.',
      'Store the copy with `setList`.',
    ],
    verify: 'tests',
    estimatedMinutes: 7,
    suite: `${header()}
const lines = container => [...container.querySelectorAll('li span')].map(span => span.textContent);
const splitLine = text => {
  const row = screen.getByText(text).closest('li');
  fireEvent.click(within(row).getByRole('button', { name: 'Split' }));
};

test('Split replaces a line with its parts', () => {
  const { container } = render(<App />);
  splitLine('Eggs and milk');
  expect(lines(container)).toEqual(['Eggs', 'milk', 'Bread', 'Rice and beans', 'Tea']);
});

test('the parts stay where the line was', () => {
  const { container } = render(<App />);
  splitLine('Rice and beans');
  expect(lines(container)).toEqual(['Eggs and milk', 'Bread', 'Rice', 'beans', 'Tea']);
});

test('only lines with " and " have a Split button', () => {
  render(<App />);
  expect(screen.getAllByRole('button', { name: 'Split' }).length).toBe(2);
});


test('splitting preserves literal spaces and every part beyond the third',()=>{const parts=['  first','second  ','<b>🦈</b>','fourth','fifth  '],text=parts.join(' and '),view=render(<App items={['before',text,'after']}/>);fireEvent.click(view.container.querySelector('button'));expect(lines(view.container)).toEqual(['before',...parts,'after']);expect(view.container.querySelector('b')).toBeNull();});
`,
  },

  /* ── useContext ───────────────────────────────────────────────────── */
  {
    id: 'react-easy3-dispatch-through-context',
    track: 'react',
    topic: 'react',
    level: 20,
    tier: 2,
    focus: ['useContext', 'useReducer'],
    title: 'Dispatch through context',
    prompt: `App keeps the tasks in a reducer and hands \`dispatch\` to \`AddTask\` and, through \`TaskList\`, to every \`TaskItem\` as an \`onDispatch\` prop. \`TaskList\` never uses it; it only passes it on. Provide \`dispatch\` through \`TasksDispatchContext\` around the page instead, have \`AddTask\` and \`TaskItem\` read it with \`useContext\`, and remove the \`onDispatch\` props. Preserve exact raw single-line task text, including empty text, spaces, Unicode and literal markup up to 2000 UTF-16 units; this exercise does not add title validation. Each submit prevents navigation, dispatches one { type: "added", text } action and clears only that field. Each checkbox dispatches { type: "toggled", id: task.id } using the current task and nearest current callback. Supplied ids can be unique strings or positive integers. Retain draft state and existing list rows through provider/parent updates, and keep separate and fresh instances independent. Obsolete onDispatch props must not decide where an action goes.`,
    starter: `import React, { createContext, useContext, useReducer, useState } from 'react';

export const TasksDispatchContext = createContext(null);

const tasksReducer = (tasks, action) => {
  switch (action.type) {
    case 'added':
      return [...tasks, { id: tasks.length + 1, text: action.text, done: false }];
    case 'toggled':
      return tasks.map((task) => (task.id === action.id ? { ...task, done: !task.done } : task));
    default:
      return tasks;
  }
};

export const AddTask = ({ onDispatch }) => {
  const [text, setText] = useState('');
  const add = (event) => {
    event.preventDefault();
    onDispatch({ type: 'added', text });
    setText('');
  };
  return <form onSubmit={add}>
    <label>New task <input value={text} onChange={(event) => setText(event.target.value)} /></label>
    <button type="submit">Add</button>
  </form>;
};

export const TaskItem = ({ task, onDispatch }) => (
  <li>
    <label>
      <input type="checkbox" checked={task.done} onChange={() => onDispatch({ type: 'toggled', id: task.id })} />
      {task.text}
    </label>
  </li>
);

const TaskList = ({ tasks, onDispatch }) => (
  <ul>
    {tasks.map((task) => <TaskItem key={task.id} task={task} onDispatch={onDispatch} />)}
  </ul>
);

const App = () => {
  const [tasks, dispatch] = useReducer(tasksReducer, [
    { id: 1, text: 'Rinse the regulator', done: false },
    { id: 2, text: 'Log the dive', done: true },
  ]);

  return <main>
    <h2>Dispatch through context</h2>
    <AddTask onDispatch={dispatch} />
    <TaskList tasks={tasks} onDispatch={dispatch} />
  </main>;
};

export default App;
`,
    skeleton: `// in App:
// <TasksDispatchContext.Provider value={dispatch}>
//   ...the page, with no onDispatch props
// </TasksDispatchContext.Provider>

// in AddTask and TaskItem:
const dispatch = useContext(TasksDispatchContext);`,
    hints: ['The `dispatch` that `useReducer` returns stays the same function for the whole life of the component, so it makes a steady context value: the components that read it never re-render because it changed.'],
    approach: [
      'In App, wrap the page in `<TasksDispatchContext.Provider value={dispatch}>`.',
      'In AddTask and TaskItem, get `dispatch` with `useContext(TasksDispatchContext)` and call it where `onDispatch` was called.',
      'Delete the `onDispatch` props from AddTask, TaskList and TaskItem, and from the places that render them.',
    ],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `${header('AddTask, TaskItem, TasksDispatchContext')}
const boxes = () => screen.getAllByRole('checkbox');

test('adding a task still works', () => {
  const { container } = render(<App />);
  fireEvent.change(screen.getByLabelText('New task'), { target: { value: 'Dry the wetsuit' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect([...container.querySelectorAll('li')].map(li => li.textContent)).toEqual(['Rinse the regulator', 'Log the dive', 'Dry the wetsuit']);
});

test('AddTask dispatches through the context', () => {
  const seen = [];
  render(<TasksDispatchContext.Provider value={action => { seen.push(action); }}><AddTask /></TasksDispatchContext.Provider>);
  fireEvent.change(screen.getByLabelText('New task'), { target: { value: 'Fill the log' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(seen).toEqual([{ type: 'added', text: 'Fill the log' }]);
});

test('TaskItem dispatches through the context', () => {
  const seen = [];
  render(<TasksDispatchContext.Provider value={action => { seen.push(action); }}><ul><TaskItem task={{ id: 7, text: 'Wash the mask', done: false }} /></ul></TasksDispatchContext.Provider>);
  fireEvent.click(boxes()[0]);
  expect(seen).toEqual([{ type: 'toggled', id: 7 }]);
});


test('adding through context preserves the exact draft text',()=>{
 const seen=[],view=render(<TasksDispatchContext.Provider value={action=>seen.push(action)}><AddTask/></TasksDispatchContext.Provider>);fireEvent.change(screen.getByLabelText('New task'),{target:{value:'  Reef <b>🦈  '}});const event=new Event('submit',{bubbles:true,cancelable:true});act(()=>view.container.querySelector('form').dispatchEvent(event));expect(event.defaultPrevented).toBe(true);expect(seen).toEqual([{type:'added',text:'  Reef <b>🦈  '}]);expect(screen.getByLabelText('New task').value).toBe('');
});
`,
  },
  {
    id: 'react-easy3-radio-group',
    track: 'react',
    topic: 'react',
    level: 20,
    tier: 2,
    focus: ['useContext', 'forms'],
    title: 'A radio group through context',
    prompt: `\`RadioGroup\` takes a \`name\`, the chosen \`value\` and an \`onChange\`, and every \`Radio\` inside it needs all three. Have \`RadioGroup\` provide \`{ name, value, onChange }\` through \`RadioContext\`, and have \`Radio\` read it with \`useContext\`. Each Radio's input takes the group's \`name\`, is \`checked\` when its own \`value\` equals the group's, and calls \`onChange\` with its own value when picked. App passes each Radio only its value and its label. Compare values strictly: numeric 0 and string "0" are different, and callbacks receive the original value rather than its DOM string form or an event. Values are strings or finite numbers. Follow changes to the group name, chosen value and callback, including an empty string value, without resetting the children. Keep the fieldset/legend and each label’s input association. Give different logical groups different names so the browser keeps their native radio selection separate. A fresh App starts with Medium selected; parent renders preserve the current choice.`,
    starter: `import React, { createContext, useContext, useState } from 'react';

export const RadioContext = createContext(null);

export const RadioGroup = ({ name, value, onChange, legend, children }) => (
  <fieldset>
    <legend>{legend}</legend>
    {children}
  </fieldset>
);

export const Radio = ({ value, children }) => (
  <label>
    <input type="radio" value={value} />
    {children}
  </label>
);

const App = () => {
  const [size, setSize] = useState('M');

  return <main>
    <h2>A radio group through context</h2>
    <RadioGroup name="size" value={size} onChange={setSize} legend="Size">
      <Radio value="S">Small</Radio>
      <Radio value="M">Medium</Radio>
      <Radio value="L">Large</Radio>
    </RadioGroup>
    <p>Chosen size: {size}</p>
  </main>;
};

export default App;
`,
    skeleton: `export const RadioGroup = ({ name, value, onChange, legend, children }) => (
  <RadioContext.Provider value={{ name, value, onChange }}>
    {/* the fieldset */}
  </RadioContext.Provider>
);

export const Radio = ({ value, children }) => {
  const group = useContext(RadioContext);
  // name={group.name}, checked={...}, onChange={() => group.onChange(value)}
};`,
    hints: ['A component can provide context to its own `children`. The Radio elements App passes in render inside RadioGroup\'s provider, so each one reads the group around it, and none of them needs the settings as props.'],
    approach: [
      'In RadioGroup, wrap the `fieldset` in `<RadioContext.Provider value={{ name, value, onChange }}>`.',
      'In Radio, read the group with `useContext(RadioContext)`.',
      'Give the input `name={group.name}`, `checked={group.value === value}` and `onChange={() => group.onChange(value)}`.',
    ],
    verify: 'tests',
    estimatedMinutes: 8,
    suite: `${header('Radio, RadioContext, RadioGroup')}
test('Medium starts checked', () => {
  render(<App />);
  expect(screen.getByLabelText('Medium').checked).toBe(true);
  expect(screen.getByLabelText('Small').checked).toBe(false);
});

test('picking Large updates the page', () => {
  const { container } = render(<App />);
  fireEvent.click(screen.getByLabelText('Large'));
  expect(container.querySelector('p').textContent).toBe('Chosen size: L');
  expect(screen.getByLabelText('Large').checked).toBe(true);
  expect(screen.getByLabelText('Medium').checked).toBe(false);
});

test('every radio carries the group name', () => {
  render(<App />);
  expect(screen.getAllByRole('radio').map(radio => radio.name)).toEqual(['size', 'size', 'size']);
});


test('numeric and string values compare strictly and callbacks preserve their type',()=>{
 const seen=[],view=render(<RadioGroup name="mixed" value={0} onChange={value=>seen.push(value)} legend="Mixed"><Radio value={0}>Number zero</Radio><Radio value="0">Text zero</Radio></RadioGroup>);const radios=[...view.container.querySelectorAll('input')];expect(radios.map(node=>node.checked)).toEqual([true,false]);fireEvent.click(radios[1]);expect(seen).toEqual(['0']);
});
`,
  },
];
