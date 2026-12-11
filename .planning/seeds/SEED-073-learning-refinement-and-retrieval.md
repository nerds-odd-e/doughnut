---
id: SEED-073
status: dormant
planted: 2026-10-12
planted_during: owner-directed backlog shaping after the OpenKB implementation assessment
trigger_when: improving note quality and retrieval quality through everyday learning and use
scope: large
---

# SEED-073: Improve knowledge through learning, refinement, and retrieval

<a id="epic-outcome"></a>
<a id="why-this-matters"></a>
<a id="alternatives-and-decision"></a>
<a id="shared-constraints"></a>
<a id="recall-proposal-validation"></a>

Read the [outcome, rationale, alternatives, constraints and validation context](learning-refinement-and-retrieval-context.md).

<a id="local-recall-evidence"></a>

[Local recall evidence and validation workflow](learning-refinement-and-retrieval-context.md#local-recall-evidence) apply to each story below.

<a id="replace-correct-but-poor-question"></a>

### Replace a correct but poor recall question

**Identity:** SEED-073#replace-correct-but-poor-question
```json dough-story-state
{"schemaVersion":1,"refinement":"not-refined","approach":"unselected"}
```

- **Goal / hypothesis.** A learner whose recall question is correct but poor
  (easy to guess, or testing a linked note rather than the focus note) can
  get a better one. A contest is judged on correctness alone, so such a
  contest is refused today and the learner must answer.
- **Open questions.** How many correct questions a learner would want
  replaced is unknown: the [comparison's](reliable-recall-question-checks-evidence.md#comparison-2026-11-17)
  reviewers judged correctness only, and the earlier quality verdict flagged
  30 of 75 sound questions. Whether to check a question before it is first
  shown, or to check stored questions that are waiting, is also undecided.
- **Effort hypothesis.** Unknown until the beneficiary's need is validated.

<a id="check-short-recall-lessons"></a>

### Check short lessons and count later recalls

**Identity:** SEED-073#check-short-recall-lessons
```json dough-story-dependencies
{"schemaVersion":1,"identity":"SEED-073#check-short-recall-lessons","dependencies":[{"supplier":{"identity":"SEED-073#validate-short-recall-lessons","href":"seeds/SEED-073-learning-refinement-and-retrieval.md#validate-short-recall-lessons"},"implementation":"The lessons story's closure lands the evidence file (groups, split, lessons, pages, lesson record) on trunk.","rationale":"This story's plan scores and appends to that evidence file and relies on its recorded digests; started from a trunk without it, the check would have no recorded split or lesson day to compare against.","condition":"SEED-073#validate-short-recall-lessons is wrapped up and its evidence file short-recall-lessons-evidence.md is on trunk.","state":"satisfied","resolution":{"revision":"51a743c6cb63d765188cde77f0d0254e797a43d3","path":".planning/seeds/SEED-073-learning-refinement-and-retrieval.md#validate-short-recall-lessons","summary":"The lessons story closed with slices 1-4 done (plan 105 at the before-cleanup revision) and its closure was fast-forwarded onto main at 8790b5d7e6; .planning/seeds/short-recall-lessons-evidence.md with the fit check, split, lessons, pages and lesson record is on main.\nCondition satisfied: SEED-073#validate-short-recall-lessons is wrapped up and its evidence file short-recall-lessons-evidence.md is on trunk.\nAccepted integration: 8790b5d7e66e76134102b55cc9dcf280593af79c on origin/refs/heads/main."}}]}
```
```json dough-story-state
{"schemaVersion":1,"refinement":"refined","approach":"planned","plan":"../slice-plans/106-check-short-recall-lessons/PLAN.md","assessment":"ready","reasons":[],"basis":{"document":"7e0c860c732e66f5db5c4f81cbfe617bcbb54118298db41b5025a523d29cbc17","plan":"07cf75a9f7c715f1db7a6425f8cb1f6e8c013e4d1a058135d31f1315b143dc99"}}
```

- **Goal.** The owner learns whether the short contrast lessons he took on
  2026-11-18 helped him use the right word later without help, compared
  with the feedback he gets today. The result is a recommendation to
  proceed to design, narrow and retest, or stop; it changes no product
  behavior. The groups, split, lessons, pages and lesson record are in the
  [evidence](short-recall-lessons-evidence.md); the counts behind the trial
  are in the [detailed proposal](learning-refinement-validation-approaches.md#validate-short-recall-lessons).
- **Dates.** Lesson day 2026-11-18. Check window 2026-11-23 to 2026-11-27,
  aimed at 2026-11-25. Four-week count due on 2026-12-16.
- **Required behavior.**
  - **Too early.** When this story is started before 2026-11-23, tell the
    owner it is too early for the check and how many days remain, and
    leave it queued, postponed. When the check is done but it is before
    2026-12-16, tell the owner the four-week count is not due yet and
    postpone that part the same way.
  - **Check.** In the window, the owner fills the frozen check sentences
    for every pair of both halves on the existing local check page, typing
    the word without notes or tools.
  - **Record.** Per pair: half, check answers (right, the paired word,
    other), minutes spent on lessons and on the check, any lesson he
    skipped, and any check item missed or late. His spelling recalls of the
    trial's notes are counted for four weeks from the lesson day from a
    fresh read-only export.
  - **Recommendation.** After the check: the counts for both halves, the
    effort, and proceed, narrow and retest, or stop, for the owner's
    review. The four-week recall count is added when it is due and may
    revise the recommendation. Evidence closeout follows the
    [shared contract](#close-out-temporary-recall-evidence).
- **Required restrictions.**
  - Production is read only: no note, alias, overlap, grade or tracker is
    written, so the comparison half's recalls stay ordinary and the
    owner's notebook and schedule are untouched ([ADR 0003](../../docs/adrs/0003-spaced-repetition-scheduling-policy-accepted.md)).
  - Pages, answers and the pair list hold private learning evidence. They
    stay in the local cache and are not committed; the seed keeps counts
    and a few short examples.
- **Out of scope.** Any product screen, model call or stored lesson state;
  lessons shown at the moment of a miss; mistakes in multiple-choice
  questions about a concept (giving and receiving, 向き and 向け, RDF
  literals), which stay a deferred promise; lessons kept as notebook
  content (a contrast note, or one deciding line in both notes); other
  learners; statistical proof.
- **Key examples.**
  1. The owner opens the check on 2026-11-20 → told it is three days too
     early; the story stays queued.
  2. For 含める and 込める, in the lesson half, he types answers to two
     unseen sentences → each is recorded as right, the paired word, or
     other.
  3. A pair in the comparison half gets the same kind of unseen sentences.
  4. The owner does the check on 2026-11-30 (day 12) → the answers are
     recorded and marked late, and reported apart from on-time answers.
  5. The lesson for a pair was skipped → reported as not taken.
- **Limits to state with the result.** One learner; 14 groups met the
  fit check, 7 a half: a direction, not proof. The comparison rests on
  those 14; the six groups that passed only through another accepted word
  or a kanji both words share are checked and
  [reported apart](short-recall-lessons-evidence.md#groups-reported-apart). The owner knows which pairs
  had lessons. Lessons come days or weeks after the misses, not at the
  miss. A lesson adds one more exposure to the pair, which the comparison
  half does not get.
- **Effort hypothesis.** S. Owner: about 20 minutes of check. Elapsed: to
  2026-11-27 for the recommendation, to 2026-12-16 for the recall count.

<a id="revisit-waiting-questions-after-linked-note-edits"></a>

### Revisit a waiting question after a linked note changes

**Identity:** SEED-073#revisit-waiting-questions-after-linked-note-edits
```json dough-story-state
{"schemaVersion":1,"refinement":"not-refined","approach":"unselected"}
```

- **Goal / hypothesis.** A learner’s waiting question may depend on information from a linked note. If an edit changes the answer, the learner needs a question and choices that reflect the correction when recall opens.
- **Open question.** Which linked-note edits matter enough to renew a question when the authored focus note still matches? Correct questions that are poor practice have their own [replacement story](#replace-correct-but-poor-question).

<a id="validate-within-note-objectives"></a>

### Validate follow-up by learning objective

**Identity:** SEED-073#validate-within-note-objectives
```json dough-story-state
{"schemaVersion":1,"refinement":"refined","approach":"planned","plan":"../slice-plans/119-validate-follow-up-by-learning-objective/PLAN.md","assessment":"ready","reasons":[],"basis":{"document":"0419aa07f5dfb9595ff082c69fea0b9c00a3491e4bfe7983c0b15ebe42103e83","plan":"89987b0326344e46f61e4a1020633532732322079dcac2fc2f4adb5eccd00e17"}}
```

- **Goal.** The owner, as a learner of broad notes, learns whether a
  follow-up chosen using evidence for the actual learning objective would
  revisit the missed part without needlessly repeating parts already
  answered successfully. Keep the note and its related progress together.
  The deliverable is an evidence-backed recommendation to proceed to
  design, narrow and retest, or stop, for the owner's review.
- **Scope.**
  - Replay the existing, frozen 100-day history for the three note families
    in the [detailed proposal](learning-refinement-validation-approaches.md#validate-within-note-objectives):
    two independent vote categories in a trust exercise, the meaning and
    grammatical classification of 対応する, and the wartime occupant
    and original building plan of Senate House. Use all available attempts
    for each note in the export, not only the previously selected misses.
  - Before comparing choices, label what each question actually tests
    (including independently assessable parts of a composite item), and
    check whether the recorded response is credible evidence of success,
    miss, partial success or unknown for that objective. Do not infer
    mastery, inability, or a need to practice from a grade alone, an
    ambiguous item or a different learning objective. A joint task can
    itself be one objective when the relationship is what is tested.
  - Compare two offline policies at the same dated cutoffs: use the latest
    note-wide result as the miss-driven review signal, or use the latest
    credible evidence for each objective to choose follow-up. The export's
    recorded correctness is the available proxy for a note-wide grade,
    not a replay of FSRS or of Donut's actual question generator. Compare
    the objectives a candidate question would practice, target retained
    difficulties and unnecessary repetitions, with a same-objective
    recovery control. Keep the candidate tied to the original note.
  - Review whether the suggested question tests the intended objective
    (not just a related or harder skill) and whether its premise and
    answer are sound. If learning purpose is not established, frame the
    recommendation conditionally; one miss does not show the learner
    wants to rehearse that fact. Report ambiguous labels, source and
    history limitations, counts and minimal examples; not a measured
    improvement in retention.
- **Required restrictions.** Read the private local cache; no production
  writes, new grades, tracker resets, note splits, or accepted content
  changes. Existing schedule and private learning history are preserved
  ([ADR 0003](../../docs/adrs/0003-spaced-repetition-scheduling-policy-accepted.md)).
  Raw answers, source text and per-attempt annotations stay Git-ignored.
  Retain only dated non-sensitive results and minimal de-identified examples;
  apply the [shared closeout contract](#close-out-temporary-recall-evidence).
- **Out of scope.** Product code, schema or objective persistence, mastery
  scores, resolving when questions should be generated or withheld, new paid
  experiments, a live learner trial, or designing the UI now. If the
  recommendation is promising, scope how the learner sees or chooses an
  objective and how it stays connected to the note in a separate design
  follow-up for owner review.
- **Key examples.**
  1. A two-part answer to the vote exercise correctly identifies the
     most-trusted quality but misses the least-trusted quality → a
     note-wide retry would repeat the pair; objective-specific follow-up
     can target just the missed category, where both parts are independently
     assessable.
  2. A correct contextual answer about handling a call follows a miss on
     the grammatical classification of 対応する → the grammar objective
     remains a follow-up candidate even though the note's latest result
     is correct. A later correct answer to the same classification
     supplies newer evidence and removes the stale miss as its rationale.
  3. A miss about the wartime occupant of Senate House and a later
     success about its original building scheme → the success addresses
     the building-plan objective, not the wartime fact. The wartime fact
     is a distinct follow-up candidate if the learner wants to recall it,
     unless newer evidence resolves it.
  4. A later correct response supplies evidence for both vote categories →
     neither old miss alone justifies more practice. If a component cannot
     be reliably assessed, retain unknown rather than manufacture a
     diagnosis.
- **Effort hypothesis.** S, medium confidence: a small annotated replay
  using the existing evidence; no new model calls or product changes.

<a id="validate-question-generation-purpose"></a>

### Validate when question generation should abstain

**Identity:** SEED-073#validate-question-generation-purpose
```json dough-story-state
{"schemaVersion":1,"refinement":"refined","approach":"planned","plan":"../slice-plans/119-validate-question-generation-purpose/PLAN.md","assessment":"ready","reasons":[],"basis":{"document":"3b3e5c8ee5c1b5ac4d55b1d4efdb30281340b920aeedddac5e08d464fe4cd4fe","plan":"25405e2802420d75d8e0090071adbe7fda13afadb967ce6b3a094a9d4f4da200"}}
```

- **Goal.** Give the owner evidence for deciding whether a learning-purpose
  check is worth designing, so learners spend recall time on facts,
  distinctions and skills they value, including deliberate catalog practice.
  Test the hypothesis that the check avoids incidental metadata questions
  without sacrificing worthwhile factual and relationship questions.
- **Scope.**
  - Replay the four checked question cases from the November 14 offline
    review against the November 13 private export: Pitest URL, Pitest
    mechanism (same note), a sparse attachment pointer and the
    ことだから／ことから relationship. Use the archived questions as the
    baseline, not fresh samples from the current generator.
  - Compare the questions the baseline shows with those a purpose check would
    allow or withhold under stipulated explicit learning goals and under
    absent or unclear intent. Hold question and note context fixed when
    changing a goal. Review both source support/answerability and fit to the
    goal; correct keys alone do not establish value. Distinguish a question
    that serves no stated purpose from one whose purpose is still unknown.
  - Report useful questions retained, low-value questions avoided,
    worthwhile questions lost, unresolved cases and where knowing the
    learner's intent changes the decision. Include a justified recommendation
    to proceed to design, narrow and retest, or stop. The owner reviews it;
    these selected cases give direction, not an estimate of production
    rates or learning gains. Stipulated goals are counterfactuals, not
    recorded learner preferences.
  - **Required restrictions.** Production is read only: no changes to
    notes, questions, grades, schedules or trackers (shared constraints
    and ADR 0003). Use the private local cache on the recorded host.
    Keep raw notes, questions, keys, learner records and review packets
    there; commit only non-sensitive conclusions, aggregate counts and
    minimal de-identified examples. Apply the
    [shared evidence closeout](#close-out-temporary-recall-evidence).
  - **Out of scope.** Live generator or paid model comparisons, new product
    prompts, a purpose field or UI, automatic suppression of metadata or
    relationship questions, changed recall scheduling, question generation
    or regeneration behavior, and new notebook content. A promising
    result informs a separate design of how purpose is expressed and how
    a recall proceeds when no question fits.
- **Key examples.**
  1. With a Pitest mechanism-learning goal, compare the archived URL and
     bytecode questions from the same note. The reference regards the
     mechanism as useful and the incidental URL as low value; the replay
     measures whether the purpose check separates them.
  2. On the same note, stipulate a goal of remembering the website. The
     URL is now a candidate worth showing; measure whether the check
     sacrifices it merely because it is metadata.
  3. A note contains only an attachment pointer; with a goal of learning
     its contents and no available substantive evidence, withholding a
     filename quiz is appropriate. Compare with an explicit filename
     catalog goal: the relationship between entry and file can be useful
     if the catalog context supports an answerable question.
  4. With the goal of distinguishing ことだから and ことから, the
     substantive relationship question is a useful control, not a reason
     to exclude relationship notes.
  5. Repeat with intent unspecified. Compare decisions before and after
     stipulating the contrasting explicit goals (including an express
     absence of a catalog goal); report when inferring purpose is
     insufficient and clarification would change what is shown.
- **Validation and decision.** See the
  [detailed proposal](learning-refinement-validation-approaches.md#validate-question-generation-purpose)
  for the original hypothesis and follow-up boundary.
- **Effort hypothesis.** S, medium confidence for the bounded offline replay
  and recommendation from an already available, checked case set.

<a id="ordering-and-scope-reduction"></a>
[Owner ordering and scope reduction](learning-refinement-and-retrieval-context.md#ordering-and-scope-reduction) applies across these stories.

<a id="close-out-temporary-recall-evidence"></a>
[Shared temporary evidence closeout](learning-refinement-and-retrieval-context.md#close-out-temporary-recall-evidence) applies to each validation.

<a id="open-decisions"></a>
<a id="when-to-surface"></a>
<a id="breadcrumbs"></a>

[Open decisions, surfacing conditions and provenance](learning-refinement-and-retrieval-context.md#open-decisions) remain shared context.

<a id="recall-question-integrity-recommendation"></a>

Read the [dated initial integrity recommendation](learning-refinement-integrity-initial-recommendation.md#recall-question-integrity-recommendation).
