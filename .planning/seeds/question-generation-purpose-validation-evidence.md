# Question generation and learning purpose: validation evidence

Story: [Validate when question generation should abstain](SEED-073-learning-refinement-and-retrieval.md#validate-question-generation-purpose).
Plan: [119-validate-question-generation-purpose](../slice-plans/119-validate-question-generation-purpose/PLAN.md).

<a id="explicit-goals-2026-12-11"></a>

## 2026-12-11: explicit learning goals

**Result.** Under explicit, stipulated goals, a simple purpose check kept all
three questions the reference judged worthwhile, including deliberate catalog
practice and the grammar relationship. It withheld all three questions the
reference judged incidental, including a correct Pitest website question when
the goal was the mechanism. The historical baseline showed all seven.
One deliberate catalog pair (an attachment filename mapping) stayed
uncertain in the reference, and the check showed it. This is a judgment on
four selected archived questions, not a measured rate. The recommendation
waits for the unknown-intent comparison below.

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

<a id="unknown-intent-pending"></a>

## Unknown intent and recommendation: pending

Pending. A later slice compares the same four questions with no stated goal,
and the attachment question with an explicit absence of catalog purpose,
against the explicit-goal results above. It then records a recommendation
(proceed, narrow and retest, or stop) and the evidence disposition. This
section has no recommendation yet.
