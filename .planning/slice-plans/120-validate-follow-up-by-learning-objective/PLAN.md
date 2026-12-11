# Validate follow-up by learning objective

**Identity:** SEED-073#validate-within-note-objectives
**Source:** [refined story](../../seeds/SEED-073-learning-refinement-and-retrieval.md#validate-within-note-objectives)

## Execution context

- Story Branch Mode; owned execution checkout: `/Users/terryyin/git/doughnut/.worktrees/validate-follow-up-by-learning-objective`; branch `codex/validate-follow-up-by-learning-objective`.
- Publisher `dashboard-territory.local-doughnut`, agent `DavidKo-chan`; starting revision `64ec178858bdbc51482af4b02bb0d9ddba4a45f0`; established accepted claim `5368f774e1712e827e0647b1aa24ee11ee2367fc` on `origin/main` and execution branch. Trunk claim CI unobserved.
- Checkout setup: `./scripts/run.sh bash scripts/worktree_setup.sh` and `./scripts/run.sh pnpm --version` succeeded (12.28.0). No product services needed.
- CI observer: GitHub `nerds-odd-e/doughnut`, `ci.yml` (donut CI), remote execution branch; coordinator `DavidKo-chan`, directory `/tmp/dough-ci-501/watch-KA82bv`, PID 57819, Codex stream session 27060/cell g19:6. Initial claim established; first increment will attach.
- Replanning: retain existing planning authority; no expansion beyond the accepted comparison.
- Published increments on execution branch: slice 1 `566d88903c059f2bf92f4e4aca810c1711e5ef65`, slice 2 `cc38609060d336c9f3917f8415c2c5b17c1a8cce`, slice 3 `0d2f07a9c3f2c918dc244fa0b2408e7de3b0a1b7`, slice 4 `305c2cef0642500d56ceb432a3e278c9baeebe3a` (observer registered).

## Goal and scope

Give the owner a recommendation on whether recalling the *part of the
note that remains difficult* adds value over a note-wide latest-result
heuristic. Compare the same frozen evidence and cutoffs for both policies,
including independently assessable components, success on a different
objective and later success on the same objective. Use three real note
families. No product implementation, live trial, paid API experiment,
new production export, schedule change or UX design. The validation
does not establish improved learning or propose a new scheduling rule.
A promising result is input to a separate design decision.

## Inputs and decisive premises

Use the private cache in the supplied integration checkout:
`/Users/terryyin/git/doughnut/.planning/tmp/recall-history/`. The
[shared evidence contract](../../seeds/learning-refinement-and-retrieval-context.md#local-recall-evidence)
names the November 13 export and November 14 replay. Read
`offline-replay/results.md`, section 5 (earlier routing replay),
`offline-replay/question-pairs.md` and the archived reviewer results.
Use `recall-answers-100d.json` as the fixed input, with 1-based row
numbers as in `offline-replay/prepare.py`. Do not substitute a later
export. Keep private scratch work in `within-note-objectives/` under the
Git-ignored cache; output only non-sensitive aggregate findings, row
references and minimal de-identified examples to
`../../seeds/within-note-objectives-validation-evidence.md` (relative to
this plan). Never commit private answers, note text, paths or annotations.

| Decisive premise / consuming operation | Observation (preparation, 2026-12-11 SGT, this worktree at `dc813a54eb`) | Result / remainder |
| --- | --- | --- |
| Parse the frozen export and gather all available attempts on each note by qualified portable path, ordered by answer time; read the response, key and source for annotation. | Ran the Python 3 isolated-mode extraction below against the exact local input and groups used by slices 1–3. | 11,091 export attempts; SHA-256 `3071dac175df47cd172c6bbc54f8fe887f475658f950ca340e9e441dde0ad3df`; window 2026-08-05T09:03:48.677Z–2026-11-13T09:03:48.677Z. Groups contain 20, 16 and 5 MCQs respectively, each with distinct timestamps, all named rows joined, stem/choices/selection/key present; no ambiguity exclusions in the three groups. The three selected source rows (4132, 1174, 3106) each have matching, nonempty, untruncated focus content in the archived graph. Whole note objects differ between correct and missed attempts: match by portablePath, not the object or title. These are export-time note snapshots, not historical revisions or proof of sound keys. The annotation and decision are the work of the slices, not claimed here. |
| Compare a note-wide correctness proxy with objective evidence from the same past attempts. | The same extraction reaches the per-attempt `correct` and question response fields; current MCP `ListRecallAnswersTool` documents recorded correctness, excluded attempts, and current note content. `RecallPromptService.generateAQuestion` uses an eligible stored prompt or generates with note/property focus; it does not implement this proposed comparison. | Grade magnitude, tracker state and actual later question selection cannot be reconstructed from this export. Both policies are explicitly offline heuristics; the story concerns follow-up choice, not FSRS replay. |

Literal observation and reusable extraction (run in the owned worktree,
native `python3 -I`; no service, credential or paid step):

```sh
python3 -I - <<'PY'
import json, hashlib
from pathlib import Path
p=Path('/Users/terryyin/git/doughnut/.planning/tmp/recall-history/recall-answers-100d.json')
raw=p.read_bytes(); data=json.loads(raw); rows=data['attempts']
for anchor,related,source in [(3911,(4132,3488,1882,1581,1213,631),4132),(1127,(1174,320,4201,4066,1516),1174),(222,(3106,414),3106)]:
 path=rows[anchor-1]['note']['portablePath']
 group=sorted([(i,r) for i,r in enumerate(rows,1) if r['note'].get('portablePath')==path],key=lambda x:x[1]['answeredAt'])
 assert set(related)<=set(i for i,_ in group)
 qfields=('stem','choices','selectedChoice','expectedAnswer')
 assert all(all(r['multipleChoice'].get(k) for k in qfields) and isinstance(r['correct'],bool) for _,r in group)
 focus=rows[source-1]['note']['graph']['focusNote']
 print(anchor,len(group),len({r['answeredAt'] for _,r in group}),sum(bool(r.get('excludedAsAmbiguous')) for _,r in group),focus['portablePath']==path,bool(focus.get('content')),focus.get('contentTruncated'))
print(len(rows),data['from'],data['to'],'sha256',hashlib.sha256(raw).hexdigest())
PY
```

The premise check returns the three rows
`3911 20 20 0 True True False`, `1127 16 16 0 True True False`
and `222 5 5 0 True True False`, with the digest above. Execution
rechecks the input digest and uses the same extraction; an absent or
changed input stops dependent comparison, rather than quietly changing
the cohort.

## Current decisions and common replay method

- Reuse the archived questions, source graphs, and earlier review of
  question soundness and answerability. The prior three-cutoff comparison
  is a starting observation, not a new result. Expand to the whole
  available histories; include disagreement and any intervening or later
  same-objective evidence. Code and MCP expose a focus and recorded
  correctness, but not stable objective identities or historical
  per-component Grades in this export. No new product representation is
  warranted by a validation; use the data it already provides.
- ADR 0003's Grade/RecallLog and existing tracker govern scheduling;
  [ADR 0002](../../../docs/adrs/0002-git-native-portable-notebook-synchronization-accepted.md)
  and [North Star: One accepted-change boundary](../../NORTH-STAR.md#one-accepted-change-boundary)
  keep private learning evidence server-side and portable content under
  accepted Git history. This offline study changes neither. No new
  architecture direction.
- Freeze these labels/rules and cutoffs before scoring. For each row,
  first read the stem, choices and source (hide key/result and later
  events while labelling what the question tests), then check response
  and key against that target and source. Annotate objective label(s),
  independent component successes/misses or unknown and reason,
  evidence quality, timestamp and row. Wrong composite choice may carry
  a sound independent component: retain that partial evidence only if
  supported by the task and selected answer. If the combined relationship
  itself matters, label it as such. Recognition or a correct guess
  is not evidence of production skill. Separate note/source disagreement,
  ambiguous questions, unclear labels and missing evidence from credible
  misses and successes; use earlier reviews and record any unresolved
  disagreement instead of forcing a verdict. Do not assume the graph
  at export time was identical when the answer was given.
- At each cutoff (inclusive), use only answers on or before it. Baseline:
  latest eligible recorded correctness for the note; a miss suggests
  revisiting the latest whole question, a success supplies no
  miss-driven target. This is a deliberately simple grade-only proxy,
  not a claim about what Donut generated. Candidate: latest credible
  evidence for each identified objective; a miss makes it eligible
  for targeted follow-up, a later credible success on the same
  objective removes that missed attempt as the reason to revisit.
  A success on a distinct objective does not resolve it. Treat uncertain
  evidence as uncertainty, not a fresh miss, and flag when a definite
  decision cannot be made. Both policies use the same history, eligibility
  checks, and assumption of learner interest; give conditional
  recommendations when that interest is unknown. No mastery clock.
- Use a row-per-cutoff table with latest note evidence, per-objective
  evidence rows, baseline decision/target(s), candidate decision/target(s),
  and the reason for any difference or uncertainty. Review the proposed
  follow-up question against the earlier objective label and source:
  same target, different/stronger target, or uncertain; check answerability
  and key without treating supplied cues as unassisted recall. If a
  proposed question changes recognition to production/application,
  record that difference rather than count it as a matched target.
  Report what would be practiced, retained misses that the baseline
  would overlook, and recently answered components unnecessarily
  repeated, not a fabricated accuracy or retention measure.

## Outside-in proof ownership

Research output is the observable result; no product test run or external
service is necessary. Each case section is dated and records input digest,
cutoffs, annotation counts (including unknown), decision table, supported
and uncertain candidate-target verdicts and limits. Keep row-level private
annotations and the reproducible extraction in the ignored cache until
closeout. Compare every required snapshot, not just the ones supporting
the hypothesis.

| Promise | Owner / proof at the report |
| --- | --- |
| Independently assessable correct and incorrect components, later answer recovering both | Slice 1: vote-category cutoffs show the two component labels, difference between whole-question and targeted follow-up, and recovery control (or documented reason the evidence is not sound). |
| Different-objective success vs. later success on the same question target | Slice 2: grammar and phone-meaning cutoffs, including later classification success; check whether suggested follow-up retains the same tested skill. |
| Another broad note, fact vs. plan, and purpose uncertainty | Slice 3: Senate House cutoffs, both objectives' histories, question soundness and conditional decision. |
| Comparative recommendation from credible evidence including limits, no product/schedule change, private-evidence disposition | Slice 4: synthesis reconciles all three tables and records proceed to design, narrow/retest or stop, with evidence-use/cleanup disposition. Review staged paths and diff for only the planned documents; no raw evidence in Git. |

At each slice boundary read the relevant results against the private
annotations and original rows; check chronology, row counts and both
policies' decisions. Use `scripts/check_diff_whitespace.sh` and a link
and anchor reading of changed documents. Use the installed
`node .agents/skills/dough-product-backlog/scripts/product-backlog.mjs read-state --link 'seeds/SEED-073-learning-refinement-and-retrieval.md#validate-within-note-objectives'`
for the preparation record. Execution's ordinary wrap-up gates remain
as in AGENTS.md; no extra full product-suite gate for this research-only
change.

## Ordered slices

### 1. Replay independently assessable vote categories
Type: Behavior
Status: done
Accepted evidence (2026-12-11): [vote-category report](../../seeds/within-note-objectives-validation-evidence.md#vote-categories); all 20 rows and five cutoffs reconciled with private annotations and source. Among 29 tested component slots: 12 successes, five misses, 12 unknown; three comparable decisions (two avoid repetition, one retains a missed target). Later coupled correct pairs leave independent recovery uncertain (two uncomparable snapshots), qualifying the November replay. Same-objective single-category recognition question has a source-supported key; interest conditional. Frozen-input, replay, report/link/whitespace and preparation checks passed; independent refactor review complete with no edits. Preserve uncertain choices separately in synthesis.
Proof: dated vote-exercise section of the evidence report and private
annotation/replay table for all 20 rows; cutoff decisions at rows 4132,
3911, 1882 and 1581 (and last visible 631). Show the component-level
verdicts, whether later evidence resolves both categories and how the
baseline/candidate question choices compare. Report unknowns and any
counterexample to the earlier replay.

Behavior: Using the frozen cohort and common method, label the
most-/least-trusted categories and check selected components against the
recorded source/key. Recompute latest evidence chronologically at the
miss, other-category success, repeated miss and later pair successes.
Compare a whole-question retry with the earlier proposed single-category
question; assess whether the source supports its key and whether it
actually tests the missed category. The result is private to the learner; do not record the vote values
in the tracked report.
Publish the first self-contained finding with both policies and the
recovery/uncertainty check.

### 2. Replay meaning and grammar within one note
Type: Behavior
Status: done
Accepted evidence (2026-12-11): [meaning and grammar](../../seeds/within-note-objectives-validation-evidence.md#meaning-and-grammar); all 16 rows reconciled, 10 recognition successes/six misses/zero unknowns for the stated recognition objectives. Three comparable cutoffs: retain the grammar miss after meaning success (1127); same follow-up (1174); no target after same-objective recovery (320, first recovered at 908). Archive's argument-frame/particle tasks are related or stronger, not equivalent; same-skill recognition candidate reviewed against source, not trialled. All five focused checks passed, independent refactor review complete without edits. Preserve the distinction between candidate question quality and learner outcome.
Proof: dated grammar section and private annotation/replay table for all
16 rows; decisions at rows 1174, 1127 and 320 (including earlier 4201,
4066, 1516 and any intervening evidence). Separate semantic and
classification evidence. State whether the proposed question actually
tests the classification, and compare the recovery decision.

Behavior: Replay the 対応する history and compare choices after a
classification miss, a successful phone interpretation and a later
successful classification. Assess the proposed particle/argument-frame
exercise in the archived replay: a displayed particle may cue the
answer, and describing its role or producing a blank is not necessarily
the original recognition objective. If necessary use a minimal same-skill
candidate for the comparison; separately note the more ambitious exercise.
Publish the finding even if labels or question quality rule out a
claimed improvement.

### 3. Replay distinct facts about a single building
Type: Behavior
Status: done
Accepted evidence (2026-12-11): [wartime use and original plan](../../seeds/within-note-objectives-validation-evidence.md#wartime-use-and-original-plan); five rows reconciled, three successes/two misses and zero unknown recognition verdicts. Three comparable eligibility snapshots: same W at 3106; additionally eligible W alongside B at 414 (no prioritization claim); W remains after B recovers at 222. Source supports the same fact but archived open-answer candidate is stronger and adds historical context not in the focus; minimal matched recognition proposal reviewed. W relevance conditional. Five focused checks passed; independent refactor review complete without edits.
Proof: dated factual case and private table for all five rows; compare
cutoffs 3106, 414 and 222 (and intervening correct answers). Record the
target, evidence and decision for each of the wartime occupant and
building-plan objectives, including source limitations and whether
the revised wartime prompt asks the same answerable fact.

Behavior: Compare the baseline and candidate choices on the Senate
House history when a wartime fact is missed and a distinct building
plan fact is later answered correctly. Check the archived proposed
question's target and cues, including intervening answers; treat the
recommendation as conditional on wanting to learn that fact. Publish
the result without counting a historical fact as a necessary objective
merely because it was missed.

### 4. Recommend the next step and settle evidence use
Type: Behavior
Status: done
Accepted evidence (2026-12-11): [synthesis](../../seeds/within-note-objectives-validation-evidence.md#synthesis-2026-12-11) reconciles all 41 attempts, 50 objective slots (25 successes, 13 misses, 12 unknown), 11 designated cutoffs (nine comparable: four retained misses, two avoid repetition, three unchanged; two uncertain), and two same-objective recovery controls. Proceed to bounded learner-choice design for owner review; no adoption, ranking, schedule or product change. Private scratch released after retrospective and verified absent on 2026-12-11 SGT; shared cache remains for sibling validations. Four focused checks passed; independent refactor review complete without edits. Only the de-identified report and plan are owned staged changes.
Proof: one dated synthesis cites the three reports and reconciles their
comparable cutoffs, counts, counterexamples, same-objective controls,
candidate-question quality, evidence limitations and recommendation.
Record evidence disposition under the shared contract; review the actual
changed/staged paths for de-identified research documents only.

Behavior: Given the completed case results, count comparable snapshots
(and unknown/uncomparable ones separately), where the candidate retains
a credible unresolved objective or avoids an unnecessary repetition,
where it errs or needs uncertain labels, and where no choice changes.
Recommend proceed to bounded design if the reliable case differences
show useful targeting and recovery without assuming new skills; narrow
and retest if useful distinctions depend on unreliable labels/questions
or uncertain relevance; stop if there is no useful supported difference.
Explain that this selected sample estimates neither prevalence nor
learning gain. The owner reviews the decision; if design is warranted,
identify the bounded design question but do not implement or Take it.
Record whether approved follow-up still needs this story's private
evidence. Release this story's scratch evidence when not needed, and
check remaining validations and approved uses before any shared-cache
removal under the
[shared closeout contract](../../seeds/learning-refinement-and-retrieval-context.md#close-out-temporary-recall-evidence).
Do not remove the other stories' evidence.

## Preparation review

Slice-plan refinement was not needed: four commit-sized outcomes, with
the same annotation/decision rule reused across cases and one final
synthesis; independent case proof loops are separated. No Structure
slice or new product design is required. Each case is at most 20 rows of
existing MCQ evidence and a few cutoffs; budget 15 active minutes per
slice. No remaining slice-specific concern identified in this bounded
offline plan. The evidence's interpretive limitations are part of the
research result, not a reason to assume a positive verdict.


## Execution complete

Product advice: Proceed to bounded design for the owner's consideration: explore how a learner sees, chooses or declines a source-supported same-skill objective tied to the existing note and its progress. The [dated synthesis](../../seeds/within-note-objectives-validation-evidence.md#synthesis-2026-12-11) supports six useful eligibility differences, three unchanged comparable cutoffs, two uncertain coupled responses and two same-objective recovery controls. No queue or product change is authorized by the recommendation.

Retrospective (2026-12-11 SGT, delivered revision `305c2cef0642500d56ceb432a3e278c9baeebe3a`): reviewed original story and plan, four published research-only increments, the accepted replay observations and de-identified report against each promised cutoff and the scope. No correction or new product/test change warranted; E2E not used because the outcome is offline research. No protection risk to existing tests or questioned unproved promise; Intent Coverage not selected. Existing direction and ADRs preserved. Process review of the coordinator's observed setup, slice clocks, returns and delivery found all four slices within their budgets, no repeated failed proof, and no consequential process correction; CI discovery delayed on planning-only increments, applicable receipt pending. Scratch release and retained sibling cache verified separately. No retrospective finding requiring another plan.
