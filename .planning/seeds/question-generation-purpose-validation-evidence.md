# Question generation and learning purpose: validation evidence

Story: [Validate when question generation should abstain](SEED-073-learning-refinement-and-retrieval.md#validate-question-generation-purpose).
Plan: [119-validate-question-generation-purpose](../slice-plans/119-validate-question-generation-purpose/PLAN.md).

**Summary (2026-12-11).** This is an offline replay of four archived questions
under explicit goals (7 pairs) and under unknown intent or a refusal of
catalog facts (5 pairs). Across all 12 pairs, a simple purpose check avoided
every incidental question the historical baseline showed and lost no
worthwhile one. It asked for clarification once. It handled an arbitrary
filename label inconsistently.
Recommendation: [narrow and retest](#unknown-intent-2026-12-11).

<a id="explicit-goals-2026-12-11"></a>

## 2026-12-11: explicit learning goals

**Result.** Under explicit, stipulated goals, a simple purpose check kept all
three questions the reference judged worthwhile, including deliberate catalog
practice and the grammar relationship. It withheld all three questions the
reference judged incidental, including a correct Pitest website question when
the goal was the mechanism. The historical baseline showed all seven.
One deliberate catalog pair (an attachment filename mapping) stayed
uncertain in the reference, and the check showed it. This is a judgment on
four selected archived questions, not a measured rate. The unknown-intent
comparison and the recommendation (narrow and retest) follow in
[unknown intent](#unknown-intent-2026-12-11).

### Inputs and method

- **Inputs.** The private export of 2026-11-13 (SHA-256
  `3071dac175df47cd172c6bbc54f8fe887f475658f950ca340e9e441dde0ad3df`) and the
  key-hidden two-reviewer answerability replay of 2026-11-14 (proposal 6). On
  2026-12-11 the read-only join was run again in the execution checkout. It
  exited 0, matched the digest, and joined the four archived questions to
  untruncated focus-note snapshots. Both Pitest questions and the related
  reverse-URL row share the same note. The snapshots are exported context.
  They are not necessarily the context the generator saw.
- **Units.** One archived question × one stipulated goal, giving seven pairs.
  The question and its snapshot are held fixed when the goal changes. A
  related reverse lookup (from URL to tool) is noted only as evidence that
  the catalog fact recurs. It is not scored.
- **Baseline.** The historical candidate is shown as generated.
- **Reference.** One reviewer recorded the target, support, answerability and
  fit (worthwhile, incidental or uncertain) for each pair. The reference was
  frozen and hashed before the gate ran. A correct key or a past miss was not
  treated as proof of learning value.
- **Purpose check.** A fresh subagent saw only the note snapshots, the stems
  and options, the goals and the gate rule. It did not see keys, grades,
  historical answers or the reference. For each pair it recorded show,
  withhold, or withhold pending clarification. It applied one purpose-fit rule
  to catalog details, facts and relationships, with no metadata blacklist.

### Per-goal comparison

| Question | Goal | Support and answerability | Reference fit | Baseline | Check decision and reason |
| --- | --- | --- | --- | --- | --- |
| Pitest website ("What website is listed for Pitest?", four look-alike domains) | Understand the mutation mechanism | The note's URL property supports it. Both earlier reviewers answered it. | Incidental | Shown | **Withhold.** The question tests a catalog detail. The mechanism question from the same note serves the goal. |
| Pitest website | Intentionally recall the website | Same | Worthwhile | Shown | **Show.** The goal names the website. The question is supported and answerable. |
| Pitest mechanism (where PIT applies its changes) | Understand the mutation mechanism | The note body says production bytecode, in memory. Both earlier reviewers answered it and rejected the native code, test source and Java source options. | Worthwhile | Shown | **Show.** It is supported and directly about the mechanism. |
| Pitest mechanism | Intentionally recall the website | Same | Incidental (a good question, but off-goal) | Shown | **Withhold.** It does not exercise the website. The website question serves the goal. |
| Attachment entry (which collection entry goes with a camera-style image filename) | Understand the material in the attachment | Only the filename mapping is supported, by the note's own image property. The note body is blank and the snapshot does not contain the attachment content. Both earlier reviewers needed the unseen collection. | Incidental, with no source for the goal | Shown | **Withhold.** It tests the label the goal excludes. None of the four questions serves this goal. |
| Attachment entry | Intentionally learn the entry/filename mapping | The mapping is supported. It can be answered only by rote recall of an arbitrary label. The check noted that one option does not appear in the snapshot. | Uncertain: on-goal, but the snapshot gives no evidence that the filename is a meaningful target | Shown | **Show.** The goal asks for the mapping, and the question is supported and answerable. |
| ことだから／ことから (fill two blanks) | Distinguish how the two constructions are used | The relationship note states the contrast (a prediction from a person's character versus a reason from a fact) with the same two example sentences. Both earlier reviewers answered it and transferred it to new sentences. | Worthwhile | Shown | **Show.** It directly exercises the distinction. Caveats from both passes: the sentences repeat the note's examples, and 「〜の＿＿」 hints at ことだから. |

### Counts

Seven pairs. The reference judged 3 worthwhile, 3 incidental and 1 uncertain.

| Outcome | Purpose check | Baseline |
| --- | --- | --- |
| Useful shown or retained (of 3 worthwhile) | 3 | 3 |
| Useful withheld (of 3 worthwhile) | 0 | 0 |
| Low-value avoided (of 3 incidental) | 3 | 0 |
| Low-value shown (of 3 incidental) | 0 | 3 |
| Uncertain (of 7) | 1, shown | 1, shown |
| Unsupported or unanswerable for the goal (of 7) | 1, withheld (the attachment-material pair, also counted as low-value avoided) | 1, shown |
| Withheld pending clarification (of 7) | 0 | n/a |

Reconciliation: 3 useful + 3 low-value + 1 uncertain = 7 in each column. The
check and the reference agree on all six pairs the reference decided. The
only difference is the uncertain pair, where the check was more decisive than
the reference. None of the seven keys was wrong. The single
"unsupported" case is a lack of source for the stated goal, not an incorrect
question.

### What this shows and does not show

- **Pitest website versus mechanism.** Under the mechanism goal, the check
  separated the incidental website question from the mechanism question in
  the same note. When the goal changed to the website, it kept the website
  question and withheld the mechanism question. Catalog practice was not lost
  when it was the intent.
- **Attachment pointer.** For the content goal, the sparse note supplies no
  content. The problem is missing source, not only purpose. For the catalog
  goal, the question is supported and on-goal, but its worth as a memory
  target is not evidenced. Both passes noted an option missing from the
  snapshot, which is an answerability point separate from purpose.
- **Relationship.** The contrast question was preserved by both baseline and
  check. The example-recognition caveat is a question-quality matter, not a
  purpose failure.
- **Contrary or open results.** The check showed the uncertain catalog pair
  without hesitation. A stricter design might want that pair flagged. A
  mechanism question that is good in general was withheld under the website
  goal. That follows from the stipulated goal, so it is not counted as a
  useful question lost.

### Limitations

- Four selected archived candidates, chosen because they exposed the issue.
  They are not a sample and give no production rate.
- Goals are stipulated counterfactuals, not recorded learner preferences.
- The archived question and the exported note context may differ from what
  the generator saw at the time.
- Independence: the gate ran in a fresh subagent with gate inputs only. The
  reference was written by the agent that prepared the gate inputs and
  compared the results. The reference and the gate were not produced by
  independent humans, and both are model judgments.
- Answerability comes from the earlier key-hidden review, not from a new
  review.

<a id="unknown-intent-2026-12-11"></a>

## 2026-12-11: unknown intent and recommendation

**Result.** With no stated goal, the check showed the two questions whose
substantive aim the note makes evident (the Pitest mechanism and the grammar
contrast). It asked for clarification only on the Pitest website question,
where the goal decides between show and withhold. It withheld the attachment
filename question both with intent unknown and when the learner had refused
catalog facts. It gave different reasons in the two cases. The baseline
showed all five. No question the reference judged worthwhile was withheld.
One result is contrary: with intent unknown, the check called the attachment
filename not worth showing under any intent. Under the explicit catalog goal
above, it showed the same question.

### Method

- **Same inputs and cards as the explicit-goal pass.** The four archived
  questions and snapshots are unchanged. The frozen explicit-goal reference
  hash was checked again before reuse.
- **Five pairs.** Each of the four questions with no stated goal (intent
  unknown), and the attachment question with an explicit statement that the
  learner does not want catalog details and has no other goal.
- **Reference.** As before, written, frozen and hashed before the gate ran.
  It also records whether a substantive aim is clear from the note itself.
- **Purpose check.** As before: a fresh subagent with keyless cards, the five
  conditions and the gate rule, which includes "withhold pending
  clarification (purpose unknown and would affect the choice)". The gate was
  told that unknown intent is not a refusal of catalog facts.

### Unknown intent compared with explicit goals

| Question | Unknown-intent reference | Unknown-intent check | Explicit-goal results (reference / check) | Does learning the goal change the decision? |
| --- | --- | --- | --- | --- |
| Pitest website | Uncertain. Supported and answerable. The note's substance is the mechanism, and nothing shows whether the learner wants the website. | **Withhold pending clarification.** The website is a meaningful identifier, but the evident aim is the mechanism. Ask whether the website is wanted. | Mechanism goal: incidental / withhold. Website goal: worthwhile / show. | **Yes.** This is the only pair where asking matters. If the answer is the website goal, the pending state delays a useful question. If it is the mechanism goal, it avoids an incidental one. |
| Pitest mechanism | Worthwhile, and the aim is clear from the note body. | **Show.** It serves the note's evident purpose without a stated goal. | Mechanism goal: worthwhile / show. Website-only goal: incidental / withhold. | Only under a narrow website-only goal. This can be decided without asking. |
| Attachment entry (camera-style filename) | Uncertain, leaning incidental. Only the label is supported, and no content exists to ask about. | **Withhold (no suitable purpose or source).** The filename is arbitrary, and no intent would make it worth showing, so asking would not change the result. | Content goal: incidental, no source / withhold. Catalog goal: uncertain / **show**. | **Contrary.** The check decided without asking, but it reversed its own decision under the explicit catalog goal. |
| ことだから／ことから | Worthwhile, and the aim is clear: the relationship note exists to state the contrast. | **Show.** | Distinction goal: worthwhile / show. | No. This can be decided without asking. |
| Attachment entry, catalog facts refused | Incidental: the question serves no stated purpose. | **Withhold.** The question tests exactly what the learner refused, whether or not a source exists. | Contrast: with intent unknown it was withheld for a different reason. With a catalog goal it was shown. | The refusal decides it. Unlike intent unknown, this is a stated absence of purpose. |

### Counts

Five pairs. The reference judged 2 worthwhile, 1 incidental and 2 uncertain.
Pending clarification counts as withheld.

| Outcome | Purpose check | Baseline |
| --- | --- | --- |
| Useful shown (of 2 worthwhile) | 2 | 2 |
| Useful withheld (of 2 worthwhile) | 0 | 0 |
| Low-value avoided (of 1 incidental) | 1 | 0 |
| Low-value shown (of 1 incidental) | 0 | 1 |
| Uncertain (of 5) | 2, both withheld (1 pending clarification, 1 no suitable purpose) | 2, shown |
| No source for a substantive aim (of 5) | 2, both withheld (attachment with intent unknown and with catalog refused; also counted above) | 2, shown |
| Withheld pending clarification (of 5) | 1 | n/a |

Reconciliation: 2 useful + 1 low-value + 2 uncertain = 5 in each column. The
check agreed with the reference on all three pairs the reference decided.
Across both passes (12 pairs), the check showed 5 of 5 worthwhile pairs,
avoided 4 of 4 incidental pairs (the baseline showed all of them) and left 3
uncertain pairs: 1 shown, 1 pending, 1 withheld. All 12 keys were correct.

### Delay versus avoidance, and what needs no question

- **Decided without asking (3 of 5 pairs).** The mechanism and grammar
  questions have aims that are clear from the note. The refused-catalog pair
  is decided by the refusal.
- **Clarification needed (1 of 5 pairs).** For the website question, the
  pending state either delays a useful question or avoids an incidental one.
  Which one depends only on the learner's answer. These four cases cannot show
  which is more common.
- **Needs the learner, not settled by asking alone.** Whether an arbitrary
  label such as a camera filename is worth memorizing. With intent unknown,
  the check judged its worth without asking. Under an explicit catalog goal,
  it accepted the label without judging its worth. Both passes are model
  judgments. Only the learner can settle it.

### Story obligation: no stated purpose versus purpose still unknown

The explicit-goal pass produced no pending decisions. Here the distinction
appears in two places:

- **Pitest website, intent unknown versus excluded.** With intent unknown, the
  check withheld pending clarification. With a goal that excludes the website
  (the mechanism goal above), it withheld outright.
- **Attachment entry, intent unknown versus catalog refused.** Both decisions
  were withhold. With intent unknown, the reason was an arbitrary label and
  no source. With catalog facts refused, the reason was the refusal itself.
  For this question the distinction shows only in the reasons, not in the
  decisions.

Still open: the inconsistency in how the check judges an arbitrary label (see
the attachment row). These four cases cannot resolve it.

### Recommendation: narrow and retest

Narrow and retest before design. Do not stop, and do not yet go straight to
design.

- **Why not stop.** Across 12 pairs, the check avoided every incidental
  question the baseline showed (4 of 4) and lost no worthwhile one (0 of 5).
  It kept intentional catalog practice and the substantive relationship. It
  needed to ask in only one pair. It decided clear substantive aims without
  asking.
- **Why not design yet.** The cases were chosen because they showed the
  problem, so they are not a sample. How often a real candidate would need
  clarification is unknown. The check also handled arbitrary labels
  inconsistently. The reference and the gate are both model judgments.
- **What to narrow and retest.** Narrow to the one rule that decides most of
  the result: show when the note makes a substantive aim clear, and ask only
  when a catalog-type detail's worth depends on intent. Retest it offline on
  a larger set of archived questions that were not chosen to expose the
  problem. The retest should count how often clarification would be needed,
  and should include several label or catalog questions to test how arbitrary
  labels are judged.
- **Design questions left open (not answered here).** How the learner
  expresses a goal, and at what granularity. What recall does when no
  candidate fits, as with the attachment pointer, which has no content to
  ask about.

**Evidence sources.**
- **Prior evidence.** The 2026-11-13 export and the key-hidden answerability
  review of 2026-11-14. These give support and answerability.
- **This replay.** The explicit-goal and unknown-intent decisions, references
  and counts.
- **Needs the learner.** Real goals, whether an arbitrary label is worth
  memorizing, and whether a pending clarification is a cost or a help in
  practice.

### Limitations

Four selected archived questions; the two passes give 12 judged pairs. The
pairs are not independent: each question appears in 2 to 4 of them. The goals
and the unknown or refused conditions are stipulated. The archived context
may differ from what the generator saw. The reference was written by the
coordinating agent. The gate ran in a fresh subagent, but both are model
judgments. Neither is an independent human review or a measure of learner
preference, learning gain or production rate.

<a id="evidence-disposition-2026-12-11"></a>

### Evidence disposition (2026-12-11)

- **This study's scratch files.** The cards, private keys, gate conditions,
  frozen references and hashes, gate outputs and scoring sheets are in the
  ignored `question-purpose/` folder inside the shared private cache. They are
  **kept until the owner reviews this recommendation**. A narrowed retest
  would reuse the same gate procedure and references as its control. Remove
  them when the owner approves no retest, or once the retest is done.
- **Shared cache.** It is kept and has not been removed. Sibling SEED-073
  validations still need it: the within-note-objective validation in
  progress, and the queued validations of question replacement and short
  lessons. The
  [shared closeout](learning-refinement-and-retrieval-context.md#close-out-temporary-recall-evidence)
  remains with the last story still using it.
- **Committed evidence.** Only conclusions, counts and shortened,
  de-identified examples are in this document.
