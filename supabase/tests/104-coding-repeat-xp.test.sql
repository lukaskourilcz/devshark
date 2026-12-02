-- A coding task pays its XP again on every later verified pass (migration
-- 090, owner, 2 December 2026). Migration 058 asked for a reset and an hour
-- first; neither is needed any more. Each repeat pays the task's XP under its
-- own award id, into user_xp and the month's ledger, and is no first pass. A
-- replayed verdict pays nothing, an unverified pass pays nothing, and a reveal
-- recorded since an open reset still forfeits that attempt's XP.

SET LOCAL ROLE service_role;

DO $$
DECLARE
  v_user    CONSTANT TEXT := 'aaaaaaaa-0000-4000-8000-000000001041';
  v_task    CONSTANT TEXT := 'js-double-numbers';
  v_award   CONSTANT TEXT := 'coding:aaaaaaaa-0000-4000-8000-000000001041:js-double-numbers';
  v_result  JSONB;
  v_xp      BIGINT;
  v_month   BIGINT;
  v_n       INTEGER := 0;
BEGIN
  -- The first pass pays, and nothing is withheld or waited for next.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000001', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT (v_result ->> 'xpAwarded')::BOOLEAN AND v_result ->> 'xpKind' = 'first' AND (v_result ->> 'firstPass')::BOOLEAN,
    format('the first pass pays: %s', v_result);
  ASSERT NOT (v_result #>> '{repeatXp,needsReset}')::BOOLEAN AND v_result #> '{repeatXp,withheld}' = 'null'::jsonb
    AND v_result #> '{repeatXp,availableAt}' = 'null'::jsonb,
    format('no reset and no hour are asked for: %s', v_result);

  -- 1. A pass right after, with no reset: the repeat XP.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000002', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT (v_result ->> 'xpAwarded')::BOOLEAN AND v_result ->> 'xpKind' = 'repeat' AND NOT (v_result ->> 'firstPass')::BOOLEAN,
    format('a pass right after pays again, as no first pass: %s', v_result);
  ASSERT EXISTS (SELECT 1 FROM public.verified_activity_awards WHERE award_id = v_award || ':r1' AND xp = 25),
    'under its own award id';

  -- 2. And again: the next id.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000003', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT v_result ->> 'xpKind' = 'repeat', format('every pass pays: %s', v_result);
  SELECT xp_repeats INTO v_n FROM public.coding_progress WHERE user_id = v_user AND task_id = v_task;
  ASSERT v_n = 2 AND EXISTS (SELECT 1 FROM public.verified_activity_awards WHERE award_id = v_award || ':r2'),
    format('two repeats on record: %s', v_n);
  SELECT quest_xp INTO v_xp FROM public.user_xp WHERE user_id = v_user;
  SELECT COALESCE(SUM(xp), 0) INTO v_month FROM public.verified_activity_awards WHERE user_id = v_user;
  ASSERT v_xp = 75 AND v_month = 75, format('25 three times: %s and %s', v_xp, v_month);

  -- 3. An unverified pass pays nothing.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000004', v_task, 'javascript', 'passed', FALSE, 0);
  ASSERT NOT (v_result ->> 'xpAwarded')::BOOLEAN, format('an unverified pass pays nothing: %s', v_result);

  -- 4. A reveal after a reset forfeits that attempt's XP.
  PERFORM public.record_coding_reset(v_user, v_task);
  ASSERT public.record_coding_repeat_reveal(v_user, v_task), 'the reveal is recorded against the open reset';
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000005', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT NOT (v_result ->> 'xpAwarded')::BOOLEAN AND (v_result ->> 'xpForfeited')::BOOLEAN,
    format('a reveal after the reset forfeits the XP: %s', v_result);
  -- The next pass, without a reveal, pays again.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000006', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT v_result ->> 'xpKind' = 'repeat', format('the next pass pays: %s', v_result);

  -- 5. A replayed verdict repeats nothing.
  v_result := public.record_coding_verdict(v_user, 'repeatxp0000000006', v_task, 'javascript', 'passed', TRUE, 25);
  ASSERT NOT (v_result ->> 'applied')::BOOLEAN AND NOT (v_result ->> 'xpAwarded')::BOOLEAN, format('a replay: %s', v_result);
END;
$$;
