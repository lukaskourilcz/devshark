-- Migration 090: a coding task pays its XP on every verified pass, not only
-- after a reset and an hour (owner, 2 December 2026). Apply after migration
-- 062. Safe to re-run; the whole file is one transaction.
--
-- Restates public.record_coding_verdict from 062 with the same name,
-- arguments, result keys and grants. Only the repeat branch changes: the
-- 'reset' and 'cooldown' refusals of 058 are gone, and repeatXp reports
-- availableAt NULL, needsReset FALSE and withheld NULL. The code in
-- production (4b6ed04e) reads those keys and then shows no
-- "reset first" line. Each repeat is still its own award id
-- ('coding:<account>:<task>:r<n>'), so a replayed Submit pays once.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
BEGIN
  IF to_regprocedure('public.record_coding_verdict(text, text, text, text, text, boolean, integer, text, text, integer, integer, integer, text)') IS NULL
     OR to_regclass('public.roadmap_attempt_coding') IS NULL THEN
    RAISE EXCEPTION 'migration 090 needs migrations 058 and 062 first';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_coding_verdict(
  p_user_id TEXT,
  p_attempt_id TEXT,
  p_task_id TEXT,
  p_track TEXT,
  p_outcome TEXT,
  p_verified BOOLEAN,
  p_xp INTEGER,
  p_subject TEXT DEFAULT 'webdev',
  p_roadmap_attempt_id TEXT DEFAULT NULL,
  p_duration_ms INTEGER DEFAULT NULL,
  p_run_count INTEGER DEFAULT NULL,
  p_hints_used INTEGER DEFAULT 0,
  p_code_hash TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_inserted INTEGER;
  v_row public.coding_progress%ROWTYPE;
  v_today DATE := (NOW() AT TIME ZONE 'UTC')::DATE;
  v_verified BOOLEAN := COALESCE(p_verified, FALSE);
  v_first_pass BOOLEAN := FALSE;
  v_first_verified BOOLEAN := FALSE;
  v_paid_before BOOLEAN := FALSE;
  v_revealed_before BOOLEAN := FALSE;
  v_reset_open BOOLEAN := FALSE;
  v_reset_revealed BOOLEAN := FALSE;
  v_settled_at TIMESTAMPTZ;
  v_settles BOOLEAN := FALSE;
  v_xp_awarded BOOLEAN := FALSE;
  v_xp_forfeited BOOLEAN := FALSE;
  v_xp_kind TEXT;
  v_withheld TEXT;
  v_repeat JSONB;
  v_code_changed BOOLEAN := FALSE;
  v_award_id TEXT;
  v_stage INTEGER;
  v_clean INTEGER;
  v_next TIMESTAMPTZ;
BEGIN
  IF p_user_id IS NULL OR char_length(p_user_id) < 8 OR char_length(p_user_id) > 128 OR
     p_attempt_id !~ '^[A-Za-z0-9:_-]{8,128}$' OR
     p_task_id !~ '^[a-z0-9-]{3,64}$' OR
     p_track NOT IN ('javascript', 'typescript', 'react', 'system-design', 'algorithms') OR
     p_outcome NOT IN ('passed', 'failed', 'error', 'timeout') OR
     p_xp < 0 OR p_xp > 10000 OR
     p_subject NOT IN ('webdev', 'geography', 'math', 'history', 'biology', 'chess', 'poker') OR
     (p_roadmap_attempt_id IS NOT NULL AND p_roadmap_attempt_id !~ '^[A-Za-z0-9_-]{16,64}$') OR
     (p_hints_used IS NOT NULL AND (p_hints_used < 0 OR p_hints_used > 20)) THEN
    RAISE EXCEPTION 'invalid_coding_verdict';
  END IF;

  IF p_roadmap_attempt_id IS NOT NULL THEN
    PERFORM 1 FROM public.roadmap_attempts a
     WHERE a.attempt_id = p_roadmap_attempt_id AND a.user_id = p_user_id
       AND a.completed_at IS NULL AND a.expires_at > NOW()
       AND (a.coding_task_ids IS NULL OR a.coding_task_ids ? p_task_id)
     FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'invalid_roadmap_attempt'; END IF;
  END IF;

  INSERT INTO public.coding_attempts (
    attempt_id, user_id, task_id, track, outcome, verified, duration_ms, run_count, hints_used
  ) VALUES (
    p_attempt_id, p_user_id, p_task_id, p_track, p_outcome, v_verified,
    p_duration_ms, p_run_count, p_hints_used
  )
  ON CONFLICT (attempt_id) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  INSERT INTO public.coding_progress (user_id, task_id, track)
  VALUES (p_user_id, p_task_id, p_track)
  ON CONFLICT (user_id, task_id) DO NOTHING;
  SELECT * INTO v_row FROM public.coding_progress
   WHERE user_id = p_user_id AND task_id = p_task_id
   FOR UPDATE;

  IF v_inserted = 0 THEN
    -- Replay of a verdict already recorded: report, never re-apply.
    RETURN jsonb_build_object(
      'applied', FALSE, 'firstPass', FALSE, 'xpAwarded', FALSE, 'xpForfeited', FALSE,
      'xpKind', NULL, 'repeatXp', NULL, 'codeChanged', FALSE,
      'status', v_row.status, 'passes', v_row.passes, 'reviewStage', v_row.review_stage,
      'nextReviewAt', v_row.next_review_at
    );
  END IF;

  -- Moved up in 052: the attempt row's lock comes before user_stats's.
  IF p_roadmap_attempt_id IS NOT NULL THEN
    INSERT INTO public.roadmap_attempt_coding (attempt_id, task_id, passed, verified)
    VALUES (p_roadmap_attempt_id, p_task_id, p_outcome = 'passed', v_verified)
    ON CONFLICT (attempt_id, task_id) DO UPDATE SET
      passed = public.roadmap_attempt_coding.passed OR EXCLUDED.passed,
      verified = public.roadmap_attempt_coding.verified OR EXCLUDED.verified,
      updated_at = NOW();
  END IF;

  IF p_outcome = 'passed' THEN
    -- 058: the first verified pass is a first pass too, after an unverified
    -- one. v_row is locked, so a concurrent Submit of this task reads the
    -- row this one writes.
    v_first_verified := v_verified AND NOT v_row.verified;
    v_first_pass := v_row.passes = 0 OR v_first_verified;
    -- Read before the update below. The API records a reveal with
    -- record_coding_reveal only before a pass, so one on record came first.
    v_revealed_before := v_row.reveal_count > 0 OR v_row.status = 'revealed';
    v_code_changed := p_code_hash IS NOT NULL AND v_row.last_code_hash IS DISTINCT FROM p_code_hash;
    -- 058: the repeat XP's state before this pass.
    v_reset_open := v_row.reset_at IS NOT NULL;
    v_reset_revealed := v_row.reset_revealed;
    v_settled_at := COALESCE(v_row.last_xp_at, v_row.best_passed_at);

    -- Review ladder: a clean pass (no hints) in a new sitting climbs one rung;
    -- two such passes retire the task. Anything else restarts at four hours.
    v_stage := v_row.review_stage;
    v_clean := v_row.clean_passes;
    IF COALESCE(p_hints_used, 0) = 0 AND v_row.passes > 0 AND
       (v_row.last_pass_sitting IS NULL OR v_row.last_pass_sitting <> v_today) THEN
      v_clean := v_clean + 1;
      v_stage := LEAST(v_stage + 1, 2);
    ELSIF COALESCE(p_hints_used, 0) > 0 THEN
      v_clean := 0;
      v_stage := 0;
    END IF;
    IF v_clean >= 2 THEN
      v_stage := 3;                            -- retired from the review queue
      v_next := NULL;
    ELSE
      v_next := NOW() + CASE v_stage WHEN 0 THEN INTERVAL '4 hours'
                                     WHEN 1 THEN INTERVAL '24 hours'
                                     ELSE INTERVAL '48 hours' END;
    END IF;

    -- 058: a verified pass closes the open reset, whether it pays or not.
    UPDATE public.coding_progress
       SET status = 'passed',
           verified = verified OR v_verified,
           passes = passes + 1,
           clean_passes = v_clean,
           last_pass_sitting = v_today,
           review_stage = v_stage,
           next_review_at = v_next,
           best_passed_at = COALESCE(best_passed_at, NOW()),
           last_code_hash = COALESCE(p_code_hash, last_code_hash),
           reset_at = CASE WHEN v_verified THEN NULL ELSE reset_at END,
           reset_revealed = CASE WHEN v_verified THEN FALSE ELSE reset_revealed END,
           updated_at = NOW()
     WHERE user_id = p_user_id AND task_id = p_task_id
     RETURNING * INTO v_row;

    -- Any verified pass is a day of learning (048). An unverified
    -- (self-reported checklist) pass is not.
    IF v_verified THEN
      PERFORM public.advance_verified_streak(p_user_id);
    END IF;

    IF v_verified AND p_xp > 0 THEN
      v_award_id := 'coding:' || public.token_account_key(p_user_id) || ':' || p_task_id;
      -- 058: an account already holding the task's award under the current
      -- id or the id of 025-038 was paid for an earlier pass.
      IF v_first_verified THEN
        v_paid_before := EXISTS (
          SELECT 1 FROM public.verified_activity_awards
           WHERE award_id IN (v_award_id, 'coding:' || p_task_id) AND user_id = p_user_id
        );
      END IF;
      IF v_first_verified AND NOT v_paid_before THEN
        -- The first verified pass pays, unless a reveal came first (048).
        v_settles := TRUE;
        IF v_revealed_before THEN
          v_xp_forfeited := TRUE;
        ELSE
          v_xp_awarded := public.record_verified_activity_xp(p_user_id, v_award_id, p_subject, p_xp);
          IF v_xp_awarded THEN v_xp_kind := 'first'; END IF;
        END IF;
      -- 090: every later verified pass pays the task's XP again (owner,
      -- 2 December 2026). No reset and no hour are needed any more. A first
      -- verified pass of an account paid for it before 058 stays unpaid, and
      -- a reveal recorded since an open reset still forfeits that attempt's XP.
      ELSIF v_first_verified THEN
        NULL;
      ELSIF v_reset_revealed THEN
        v_settles := TRUE;
        v_xp_forfeited := TRUE;
      ELSE
        v_settles := TRUE;
        v_xp_awarded := public.record_verified_activity_xp(
          p_user_id, v_award_id || ':r' || (v_row.xp_repeats + 1), p_subject, p_xp
        );
        IF v_xp_awarded THEN v_xp_kind := 'repeat'; END IF;
      END IF;

      IF v_settles THEN
        UPDATE public.coding_progress
           SET last_xp_at = NOW(),
               xp_repeats = xp_repeats + CASE WHEN v_xp_kind = 'repeat' THEN 1 ELSE 0 END
         WHERE user_id = p_user_id AND task_id = p_task_id
         RETURNING * INTO v_row;
      END IF;
      -- The same keys as 058, so the code in production reads them: nothing
      -- is ever withheld, and no time or reset is waited for.
      v_repeat := jsonb_build_object('availableAt', NULL, 'needsReset', FALSE, 'withheld', NULL);
    END IF;
  ELSE
    -- A failed, errored or timed-out run after a pass sends the task back to the
    -- short interval; before any pass it only marks the task as started.
    UPDATE public.coding_progress
       SET review_stage = CASE WHEN status = 'passed' THEN 0 ELSE review_stage END,
           clean_passes = CASE WHEN status = 'passed' THEN 0 ELSE clean_passes END,
           next_review_at = CASE WHEN status = 'passed' THEN NOW() + INTERVAL '4 hours' ELSE next_review_at END,
           updated_at = NOW()
     WHERE user_id = p_user_id AND task_id = p_task_id
     RETURNING * INTO v_row;
  END IF;

  RETURN jsonb_build_object(
    'applied', TRUE, 'firstPass', v_first_pass, 'xpAwarded', v_xp_awarded,
    'xpForfeited', v_xp_forfeited, 'xpKind', v_xp_kind, 'repeatXp', v_repeat,
    'codeChanged', v_first_pass OR v_code_changed,
    'status', v_row.status, 'passes', v_row.passes, 'reviewStage', v_row.review_stage,
    'nextReviewAt', v_row.next_review_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.record_coding_verdict(
  TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, INTEGER, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_coding_verdict(
  TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, INTEGER, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT
) TO service_role;

COMMENT ON FUNCTION public.record_coding_verdict(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, INTEGER, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT)
  IS 'Called by public.accept_learning_path_coding_result.';
COMMIT;
