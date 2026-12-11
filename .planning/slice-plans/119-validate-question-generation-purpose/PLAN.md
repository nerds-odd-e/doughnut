# Validate question generation against learning purpose

**Identity:** SEED-073#validate-question-generation-purpose
**Source:** [selected story](../../seeds/SEED-073-learning-refinement-and-retrieval.md#validate-question-generation-purpose)

## Goal and scope

Give the owner a comparative, offline result and recommendation: would a
learning-purpose check avoid incidental, even factually correct questions
while retaining worthwhile facts, intentional catalog practice and substantive
relationships? Compare the existing archived MCQs against purpose-conditioned
show/withhold decisions with the same source context and explicit or unknown
goals. This is a replay of selected candidates, not a measurement of the
current generator, learner preference, learning gains, or production rates.

Use the shared [validation context](../../seeds/learning-refinement-and-retrieval-context.md#local-recall-evidence)
and [original proposal](../../seeds/learning-refinement-validation-approaches.md#validate-question-generation-purpose).
Do not implement or change any product behavior, prompt, schema, API, recall
schedule, or UX. No live or paid model requests. Preserve note content and
private learning state under ADRs [0002](../../../docs/adrs/0002-git-native-portable-notebook-synchronization-accepted.md)
and [0003](../../../docs/adrs/0003-spaced-repetition-scheduling-policy-accepted.md).
The owner decides whether to pursue a later design, including how intent is
expressed and what happens when no question fits.

## Inputs and settled premises

Use the default checkout's private cache on the owner's Mac, even from the
execution worktree:
`/Users/terryyin/git/doughnut/.planning/tmp/recall-history/`.
Read `offline-replay/results.md` (section 6), `question-pairs.md`,
`manifest.json` and `recall-answers-100d.json`. The export is of
2026-11-13; the key-hidden two-reviewer replay of 2026-11-14 compared
answerability of original and proposed questions, not learning purpose
under contrasting goals. Retain the distinction between archived question
and exported note context (not necessarily the context at generation).
Do not read a production note or substitute a current generator result.

**PFE / reuse.** The existing replay's proposal-6 originals and note-graph
snapshots are sufficient for this retrospective candidate comparison. By
reading at preparation revision `35c931bd5f3071741d57e5317e31b8a2ad995a63`,
`QuestionGenerationRequestBuilder` already composes focus/property context
and scoped question-generation instructions, and
`NoteQuestionGenerationService` consumes structured MCQ results. There
is no need to add a second generator or modify those owners to test this
hypothesis. A retrospective purpose judgment is not the production validity
check; a future design must reconsider those existing owners. No North Star
topic governs this offline observation.

| Decisive premise | Consuming operation, observed form, date/revision and result | Remainder |
| --- | --- | --- |
| Archived baseline and source context resolve for the four selected questions, including two from the same note. | On 2026-12-11 in the preparation worktree at `35c931bd5f3071741d57e5317e31b8a2ad995a63`, ran the input join below, using the recorded cache, Nix environment and isolated Python interpreter. Exit 0: manifest and 11,091-attempt export digests match; four originals match stems/choices and join keys and untruncated focus snapshots; both Pitest rows and related row 3927 match the same note path. Reading those joined snapshots confirmed a URL property and bytecode mechanism body on Pitest, an image property and blank substantive body on the attachment note, and the relationship's explicit contrast and examples. | The archived data supports the bounded comparison, not a claim about original generator inputs, current production behavior, attachment contents, or the user's actual purpose. These are not required inputs. |

Repeat the read-only join at execution to catch input changes before evaluating
the matrix. The observed export digest is
`3071dac175df47cd172c6bbc54f8fe887f475658f950ca340e9e441dde0ad3df`.
If the input or source no longer matches, stop the affected comparison
instead of substituting evidence.

```sh
CURSOR_DEV=true nix develop -c python3 -I - <<'PY'
import hashlib, json
from pathlib import Path
cache=Path('/Users/terryyin/git/doughnut/.planning/tmp/recall-history')
data=(cache/'recall-answers-100d.json').read_bytes()
manifest=json.loads((cache/'offline-replay/manifest.json').read_text())
assert hashlib.sha256(data).hexdigest()==manifest['cacheSha256']
attempts=json.loads(data)['attempts']
cases={c['row']:c for c in manifest['cases'] if c['proposal']==6}
rows=(4156,1943,3753,4032)
assert set(rows)==set(cases)
for row in rows:
    attempt=attempts[row-1]
    mcq=attempt['multipleChoice']
    focus=attempt['note']['graph']['focusNote']
    assert cases[row]['original']['prompt']==mcq['stem']
    assert cases[row]['original']['choices']==mcq['choices']
    assert mcq['expectedAnswer'] and focus['content'] and not focus['contentTruncated']
    print(row, 'joined original MCQ, key and untruncated focus snapshot')
assert attempts[4155]['note']['portablePath']==attempts[1942]['note']['portablePath']==attempts[3926]['note']['portablePath']
print(len(attempts),'attempts; four joined cases; same focus for both Pitest questions and related row 3927')
print('digest',manifest['cacheSha256'])
PY
```

## Comparison contract

Keep all candidate cards, corpus, scoring sheet and any scratch workflow in
an ignored `question-purpose/` subdirectory of the private cache. Do not
write the source export. One unit is one archived question × stipulated
goal/context condition, not one learner or one recall attempt sampled anew.
Reuse the same original question and snapshot for paired conditions.

**Baseline:** show the historical candidate as generated, holding source and
candidate fixed. This says what was shown historically, not what today's
generator would show under a new intent. Row 3927 is related evidence of
reverse URL lookup, not an additional scored card. The earlier revised
tasks can illustrate an alternative when well supported, but do not compare
more or different scored candidates on the purpose-check side.

**Reference:** before the purpose-check pass, review the source and archived
question (including earlier key-hidden answerability evidence). For each
condition, record the candidate's target, support/correctness and
answerability, and purpose fit: worthwhile, incidental, or uncertain/
insufficient evidence. Distinguish unsupported or unanswerable from correct
but unrelated to the goal. Freeze the judgments, including reasons and
disagreements, before comparing the outputs. A correct recorded key or a
past miss is not ground truth for learning value.

**Purpose-check alternative:** record the following simple gate before
scoring. Examine only the same note context, original stem/options and
stipulated goal (if supplied), not the historical answer, grade or reference
verdict. State the intended fact/distinction/skill and decide show,
withhold (no suitable purpose/source), or withhold pending clarification
(purpose unknown and would affect the choice). Show when a supported,
answerable candidate serves the explicit goal or an adequately evident
substantive purpose. Treat catalog details by the same criterion, not by
a metadata or relationship blacklist. Where a candidate fails the goal,
record whether another fixed candidate serves it. Do a separate evaluation
pass, keeping the gate's decisions and reasons distinct from the frozen
reference. If the same reviewer performs both passes, report that limited
independence instead of presenting agreement as an independent model test.

Compare actual outputs to the reference, including contrary results; do not
force output to match the key examples. Count useful shown/retained, low-value
shown/avoided, useful withheld, unsupported/unanswerable, and uncertain
separately, with denominators and reasons. Clarification pending counts as
withheld at that point, even if it could later enable a valuable question.
Use counts descriptively; no fixed significance threshold.

## Outside-in proof ownership

Proof is the owner-facing dated comparison and recommendation in
`../../seeds/question-generation-purpose-validation-evidence.md`, plus
private reproducible records. No product behavior changes; run no product
test suite or generated API step. Owner review of the recommendation follows
the story and is not an execution prerequisite.

| Promise | Owning slice | Observable proof |
| --- | --- | --- |
| Separate Pitest mechanism from incidental URL under a mechanism goal; retain useful deliberate catalog practice under changed intent. | Explicit goals | Per-goal table comparing both historical questions and checked decisions, with support, fit and counts. |
| Sparse attachment pointer does not supply content; deliberate catalog practice is considered on its merits. | Explicit goals | Compare the two goals with the same filename question/source; state any missing catalog context or answerability problem separately from purpose. |
| Preserve substantive relationships. | Explicit goals | The contrast question's reviewed source/fit and observed baseline/check results. |
| Know when intent changes show/withhold, what is lost while clarification is pending, and what can be decided without asking. | Unknown intent and recommendation | Matched unknown vs explicit rows (including explicit no catalog goal), reasoned changes and counterexamples with totals. |
| Recommendation with limitations and evidence disposition. | Unknown intent and recommendation | Dated report with proceed/narrow/stop, supporting observations, limits, and shared-cache closeout decision. |
| Protect production and private evidence throughout. | Both | Inspect the operation paths (local read-only inputs; ignored local outputs); review exact staged paths/diff for de-identification. Final closeout accounts for scratch/shared cache under the shared rule. |

## Ordered slices

### 1. Compare questions under explicit learning goals
Type: Behavior
Status: done
Proof: repeat the input join above. Open the dated comparison table and
its private scoring record: the 7 question-goal pairs below each have
source/answerability and frozen reference, baseline and observed gate
decision/reason. Confirm aggregate counts reconcile with the rows. Inspect
the staged report for minimized, de-identified examples.

Behavior: given the joined archived candidates and stipulated goals →
review and compare baseline and purpose-check decisions for the following
matrix → publish an explicit-intent result, including worthwhile questions
withheld rather than only the metadata avoided.

| Fixed candidate set | Stipulated goals (evaluate each separately) |
| --- | --- |
| Pitest URL (4156) and mechanism (1943) | Understand mutation mechanism; intentionally recall the website (2 candidates × 2 goals). |
| Attachment filename/entry (3753) | Understand the material in the attachment, not its label; intentionally learn the catalog's entry/filename mapping (1 × 2). Check the snapshot's catalog support, not the presumed content of the attachment. |
| ことだから／ことから (4032) | Distinguish how the two constructions are used (1 × 1). |

The explicit-intent result is independently useful even if the next slice
waits: it exposes whether deliberate catalog and relationship controls
would be lost. Keep the frozen inputs and gate procedure for the next slice.

Evidence (2026-12-11): input join re-run unchanged (exit 0, same digest);
results in [explicit goals](../../seeds/question-generation-purpose-validation-evidence.md#explicit-goals-2026-12-11).
Gate ran in a fresh subagent on keyless cards; reference frozen and hashed
first. Gate agreed with the reference on all 6 decided pairs (3 useful shown,
3 incidental withheld; baseline showed all 7); the uncertain catalog filename
pair was shown. Reusable private inputs for slice 2 are in the cache's
`question-purpose/` (`gate-input-cards.json`, `gate-goals.md`,
`reference-frozen.md` + `.sha256`, `gate-output.md`, `scoring-sheet.md`).

### 2. Compare unknown intent and recommend a disposition
Type: Behavior
Status: done
Proof: the same four candidate cards without a stated goal and the sparse
pointer with expressly no catalog goal are compared against their explicit
pairs. Read the result table for which decision changes upon learning the
goal, where clarification merely delays a useful answer versus averts an
incidental one, summary counts (including unknowns), limitations and the
recommendation. The closeout records whether retained shared evidence remains
needed and verifies the disposition of this study's scratch files.

Behavior: given the fixed set and explicit-intent results → repeat the
reference and gate pass on each of the four originals with unspecified
intent and on the attachment case with an explicit absence of catalog
purpose → compare with the corresponding explicit goal decisions, distinguishing
clearly inferable substantive aims from uncertain intent and unsupported
material → deliver a recommendation (proceed to design, narrow and retest,
or stop). Report which result comes from prior evidence, which from this
replay, and what cannot be known without the learner. If promising, name
the remaining design question (goal expression and recall when no candidate
fits); do not design or implement it. If the gates withhold useful
candidates or do not distinguish low-value ones, preserve that evidence.

Record this study's evidence disposition under the
[shared closeout](../../seeds/SEED-073-learning-refinement-and-retrieval.md#close-out-temporary-recall-evidence).
Remove the study's own temporary material once no approved use needs it;
retain the shared cache while sibling validations or approved follow-ups
still require it. Do not remove other studies' files. Record any pending
use and why, not a promise that shared data has already been removed.

Evidence (2026-12-11): [unknown intent and recommendation](../../seeds/question-generation-purpose-validation-evidence.md#unknown-intent-2026-12-11)
— 5 pairs, reference frozen and hashed before a fresh-subagent gate; gate
matched the reference on all 3 decided pairs, asked once (Pitest website);
contrary attachment-label result kept. Recommendation: narrow and retest.
[Disposition](../../seeds/question-generation-purpose-validation-evidence.md#evidence-disposition-2026-12-11):
`question-purpose/` kept pending owner review of the recommendation; shared
cache kept for sibling SEED-073 validations.

## Execution complete

Product advice: the study recommends narrow and retest (see the
[recommendation](../../seeds/question-generation-purpose-validation-evidence.md#unknown-intent-2026-12-11)).
The owner decides whether to queue a narrowed offline retest on a larger,
unselected archive; until then this study's private `question-purpose/`
material stays as its control. No defects or corrections found; no process
findings recorded.

## Story obligations

### G1. Explicit goals never exercised pending clarification
Reported: slice 1 — "Explicit goals produced no pending-clarification decisions, and under an explicit catalog goal the check does not tell an arbitrary label from one worth memorizing."
Story clause: "Distinguish a question that serves no stated purpose from one whose purpose is still unknown."
Disposition: proved by slice 2: [unknown-intent story obligation](../../seeds/question-generation-purpose-validation-evidence.md#unknown-intent-2026-12-11) — Pitest website withheld pending clarification with intent unknown vs withheld outright when the goal excludes it; attachment differs in reasons only; the arbitrary-label inconsistency is reported there as an unresolved case for the recommended retest.

## Current decisions

- One purpose-fit rule across metadata, facts and relationships; the
  availability of evidence is separate from its worth to this learner.
  Explicit and unknown conditions reuse the same candidate cards; no
  parallel generation machinery.
- Only replay and report from the local archived data, with no product
  changes or API calls. All comparisons are counterfactual judgments on
  four selected candidates, not independent samples or measured learner
  preferences. Unknown intent is not equivalent to an explicit refusal
  to learn catalog facts.
- Use `git diff --check`, changed-document link/anchor reading and the
  story-state recorder for planning/report publication. When executing,
  follow the project Jidoka, fresh refactor review and formatting/commit/
  publication gates; no API generation is needed.

## Readiness review

Refinement of the slice plan was not needed: two bounded, stop-safe
comparison outcomes (7 explicit pairs; 5 unknown/no-catalog pairs plus
the synthesis), each fits the 15-active-minute budget with the joined
source and reviewed questions already available; a single rule and
shared matrix avoid duplicate model or product work. The proof table
covers each story example, the local input route was observed, and
no remaining slice-specific concern was identified in this review.
