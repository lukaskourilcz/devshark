/** The coding catalogue: every task normalized from its English source, plus
 * the projections the API serves. Never imports the solutions module, so a
 * client bundle that pulled this in by mistake would still carry no answers;
 * the launch contracts forbid that import anyway.
 *
 * Two modules, on purpose. This one holds everything authored, which the
 * content contract keeps proving solvable and which history (a passed record,
 * a bookmark, an imported attempt) still resolves against. `./active` holds
 * what may be issued: the same list with the audit's eligibility gate applied
 * through the registry (`lib/curation.ts`). Every issuing path — a task by id,
 * a Learn level's quota, the section lists, the practice queue, the browser
 * index — reads `./active`, so a retired task cannot be reached by any of
 * them, and nothing here offers an issuing lookup to forget the gate with. */

import type {
  CodingTask,
  CodingTaskSummary,
  CodingTrack,
  PlayableCodingTask,
} from '../../shared/coding-catalog';
import { isFreeCodingTask } from '../../shared/tiers';
import { difficultyOf } from '../../shared/coding-catalog';
import { mergeTask, type CodingTaskSource } from './types';
import { JAVASCRIPT_TASKS } from './tasks/javascript';
import { TYPESCRIPT_TASKS } from './tasks/typescript';
import { REACT_TASKS } from './tasks/react';
import { SYSTEM_DESIGN_TASKS } from './tasks/system-design';
import { JAVASCRIPT_LOOP_TASKS } from './tasks/javascript-loops';
import { TYPESCRIPT_LOOP_TASKS } from './tasks/typescript-loops';
import { REACT_LOOP_TASKS } from './tasks/react-loops';
import { JAVASCRIPT_DEBUG_TASKS } from './tasks/javascript-debug';
import { ALGORITHM_TASKS } from './tasks/algorithms';
import { DSA_FOUNDATIONS_TASKS } from './tasks/dsa';
import { DSA_ADVANCED_TASKS } from './tasks/dsa-advanced';
import { EASY_JAVASCRIPT_A_TASKS } from './tasks/easy-javascript-a';
import { EASY_JAVASCRIPT_B_TASKS } from './tasks/easy-javascript-b';
import { EASY_JAVASCRIPT_C_TASKS } from './tasks/easy-javascript-c';
import { EASY_TYPESCRIPT_A_TASKS } from './tasks/easy-typescript-a';
import { EASY_TYPESCRIPT_B_TASKS } from './tasks/easy-typescript-b';
import { EASY_REACT_A_TASKS } from './tasks/easy-react-a';
import { EASY_REACT_B_TASKS } from './tasks/easy-react-b';
import { EASY_ALGORITHMS_A_TASKS } from './tasks/easy-algorithms-a';
import { MEDIUM_HARD_JAVASCRIPT_A_TASKS } from './tasks/medium-hard-javascript-a';
import { MEDIUM_HARD_TYPESCRIPT_A_TASKS } from './tasks/medium-hard-typescript-a';
import { MEDIUM_HARD_REACT_A_TASKS } from './tasks/medium-hard-react-a';
import { MEDIUM_HARD_ALGORITHMS_A_TASKS } from './tasks/medium-hard-algorithms-a';
import { MEDIUM_HARD_JAVASCRIPT_B_TASKS } from './tasks/medium-hard-javascript-b';
import { SPECS, buildEvolvingTasks } from './tasks/evolving';
import { TYPESCRIPT_EVOLVING } from './tasks/evolving-typescript';
import { REACT_EVOLVING } from './tasks/evolving-react';
import { extendSpecs } from './tasks/evolving-advanced';
import { buildFullStackTasks } from './tasks/fullstack';
import { expandEvolvingTasks } from './tasks/evolving-checkpoints';
import { DEBUG_EVOLVING } from './tasks/evolving-debug';
import { PATH_SPECS } from './tasks/paths';
import { REVIEWED_MEDIUM } from './difficulty-review';
import { buildFullStackPathTasks } from './tasks/paths-fullstack';

/** The Easy-band waves of #226, one file per track and wave
 * (`tasks/easy-<track>-<wave>.ts`, solutions under the same name). They fill
 * the Coding section's Easy band and stay out of every Learn level's quota:
 * that quota takes the first tasks of a level in catalogue order, so a new
 * tier 1 task would otherwise replace the one a level has always asked for. */
const EASY_BAND: CodingTaskSource[][] = [
  EASY_JAVASCRIPT_A_TASKS,
  EASY_JAVASCRIPT_B_TASKS,
  EASY_JAVASCRIPT_C_TASKS,
  EASY_TYPESCRIPT_A_TASKS,
  EASY_TYPESCRIPT_B_TASKS,
  EASY_REACT_A_TASKS,
  EASY_REACT_B_TASKS,
  EASY_ALGORITHMS_A_TASKS,
];

/** Ids of the Easy-band tasks; `tasksForLevel` in `./active` skips them. */
export const EASY_BAND_TASK_IDS: ReadonlySet<string> = new Set(EASY_BAND.flat().map((task) => task.id));

/** The Medium and Hard waves of #226 (`tasks/medium-hard-<track>-<wave>.ts`,
 * solutions under the same name). Each challenge combines techniques the Easy
 * band taught: tier 3 reads Medium and tier 4 Hard (5 for a React capstone),
 * with no authored difficulty. They stay out of every Learn level's quota for
 * the same reason as the Easy band: the quota takes a level's first tasks in
 * catalogue order, and a new challenge would take the seat of one the level
 * has always asked for. English only. */
const MEDIUM_HARD_BAND: CodingTaskSource[][] = [
  MEDIUM_HARD_JAVASCRIPT_A_TASKS,
  MEDIUM_HARD_TYPESCRIPT_A_TASKS,
  MEDIUM_HARD_REACT_A_TASKS,
  MEDIUM_HARD_ALGORITHMS_A_TASKS,
  MEDIUM_HARD_JAVASCRIPT_B_TASKS,
];

/** Ids of the Medium and Hard waves; `tasksForLevel` in `./active` skips them. */
export const MEDIUM_HARD_BAND_TASK_IDS: ReadonlySet<string> = new Set(MEDIUM_HARD_BAND.flat().map((task) => task.id));

/** The DSA Foundations tasks (#493): the code exercises of the DSA path that
 * E5 (#496) retired, kept as coding tasks on the algorithms track with topic `dsa`, levelled to the DSA Learn
 * topic. Listed in `sources` before the bands, so a tier-1 task here sorts
 * ahead of a band task of the same level and tier. */
export const DSA_FOUNDATIONS_TASK_IDS: ReadonlySet<string> = new Set(DSA_FOUNDATIONS_TASKS.map((task) => task.id));

const sources: CodingTaskSource[][] = [
  JAVASCRIPT_TASKS,
  JAVASCRIPT_LOOP_TASKS,
  JAVASCRIPT_DEBUG_TASKS,
  TYPESCRIPT_TASKS,
  TYPESCRIPT_LOOP_TASKS,
  REACT_TASKS,
  REACT_LOOP_TASKS,
  SYSTEM_DESIGN_TASKS,
  ALGORITHM_TASKS,
  DSA_FOUNDATIONS_TASKS,
  DSA_ADVANCED_TASKS,
  ...EASY_BAND,
  ...MEDIUM_HARD_BAND,
];

/** Every task: tracks in catalogue order, then level, tier, and authored order
 * within a track, so a Learn level always picks its gentlest tasks first. */
const TRACK_ORDER: Record<string, number> = { javascript: 0, typescript: 1, react: 2, 'system-design': 3, algorithms: 4 };
export const CODING_TASKS: readonly CodingTask[] = sources
  .flatMap((tasks) => tasks.map((task, order) => ({ task: mergeTask(task), order })))
  .concat(expandEvolvingTasks([...buildEvolvingTasks({ ...extendSpecs({ ...SPECS, ...TYPESCRIPT_EVOLVING, ...REACT_EVOLVING }), ...DEBUG_EVOLVING, ...PATH_SPECS }), ...buildFullStackTasks(), ...buildFullStackPathTasks()]).map((task, order) => ({ task, order })))
  .sort((a, b) => (TRACK_ORDER[a.task.track] - TRACK_ORDER[b.task.track]) || (a.task.level - b.task.level) || (a.task.tier - b.task.tier) || (a.order - b.order))
  // The difficulty review of 2 December 2026 relabels some Easy tasks Medium.
  .map(({ task }) => (Object.prototype.hasOwnProperty.call(REVIEWED_MEDIUM, task.id) && !task.difficulty ? { ...task, difficulty: 'medium' as const } : task));

const ALL_BY_ID = new Map(CODING_TASKS.map((task) => [task.id, task]));
const BY_LEGACY = new Map(CODING_TASKS.filter((task) => task.legacyId).map((task) => [task.legacyId!, task]));

/** Any authored task by id, retired ones included. For history only — a
 * passed record, a bookmark, a garden path, an imported attempt — never for
 * issuing. The issuing lookup is `codingTaskById` in `./active`. */
export const codingTaskForHistory = (id: string): CodingTask | undefined => ALL_BY_ID.get(id);
export const codingTaskByLegacyId = (legacyId: string): CodingTask | undefined => BY_LEGACY.get(legacyId);

/** How many tasks a Learn level asks for: one for levels 1–5, two for 6–15,
 * up to three for 16–25. Deterministic: the first tasks in catalogue order. */
export function levelTaskQuota(level: number): number {
  if (level <= 5) return 1;
  if (level <= 15) return 2;
  return 3;
}

export function summarize(task: CodingTask): CodingTaskSummary {
  return {
    id: task.id,
    track: task.track,
    ...(task.topic !== task.track ? { topic: task.topic } : {}),
    level: task.level,
    tier: task.tier,
    difficulty: difficultyOf(task),
    focus: task.focus,
    title: task.title,
    verify: task.verify,
    ...(task.format ? { format: task.format } : {}),
    estimatedMinutes: task.estimatedMinutes,
    ...(isFreeCodingTask(task.id) ? { free: true as const } : {}),
  };
}

/** Strip everything a learner must not see before submitting: design answers,
 * drill keys and orders. Visible tests are part of the task and stay. */
export function playable(task: CodingTask): PlayableCodingTask {
  const out: PlayableCodingTask = {
    ...summarize(task),
    ...(task.legacyId ? { legacyId: task.legacyId } : {}),
    prompt: task.prompt,
    ...(task.previousRequirements ? { previousRequirements: task.previousRequirements } : {}),
    ...(task.references ? { references: task.references } : {}),
    starter: task.starter,
    ...(task.skeleton ? { skeleton: task.skeleton } : {}),
    hints: task.hints,
    ...(task.approach ? { approach: task.approach } : {}),
    ...(task.tests ? { tests: task.tests } : {}),
    ...(task.typeTests ? { typeTests: task.typeTests } : {}),
    ...(task.suite ? { suite: task.suite } : {}),
    ...(task.checklist ? { checklist: task.checklist } : {}),
    ...(task.api ? { api: task.api } : {}),
    ...(task.failureHints ? { failureHints: task.failureHints } : {}),
    ...(task.pitfall ? { pitfall: task.pitfall } : {}),
  };
  if (task.design) {
    out.design = {
      scenario: task.design.scenario,
      brief: task.design.brief,
      passMark: task.design.passMark,
      steps: task.design.steps.map((step) => ({ key: step.key, title: step.title, prompt: step.prompt, options: step.options })),
    };
  }
  if (task.drill) {
    const { format, scenario, prompt, unit, options, steps } = task.drill;
    out.drill = { format, scenario, prompt, ...(unit ? { unit } : {}), ...(options ? { options } : {}), ...(steps ? { steps } : {}) };
  }
  return out;
}
