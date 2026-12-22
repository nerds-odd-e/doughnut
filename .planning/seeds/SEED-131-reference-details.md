---
id: SEED-131
status: dormant
planted: 2026-11-17
planted_during: product backlog shaping for note references and retrieval
trigger_when: improving the evidence shown with references in notes and retrieval
scope: medium
---

# SEED-131: See why another note references this one

## Why This Matters

People reading a Donut note or using retrieved notes as evidence can see which
notes reference it. To tell what relationship the author meant or how the
author used the link in prose, they need to open the source note and find the
link. Show enough of the authored reference in both places to judge whether to
follow it. This advances the backlog direction of retrieving the right evidence
for people and connected assistants.

## Alternatives and Decision

Two stories each carry one kind of evidence through the note view and retrieval.
The property type names an authored relationship. The prose excerpt shows how
the author used the reference in context. Each gives readers something they can
use as soon as it ships.

The smaller change would add both details to the note view and put retrieval in
a third story. It would help people browsing notes sooner. Until the third story
shipped, retrieval consumers would still have to open the source notes to find
either detail. Deferring all changes leaves that manual workflow in both places.

## Story Decomposition

<a id="see-surrounding-text-in-references"></a>

### See surrounding text in references

**Identity:** SEED-131#see-surrounding-text-in-references
```json dough-story-state
{"schemaVersion":1,"refinement":"refined","approach":"planned","plan":"../slice-plans/119-see-surrounding-text-in-references/PLAN.md","assessment":"ready","reasons":[],"basis":{"document":"30063aab935f8404d88ea0b3777f0dbf6da12a4ddac9992ad3a8d576d2c8009a","plan":"4e51166e66ca95cda599e9947abe3fb3ca93508383022b9b8cbcaf0a126c3937"}}
```

**Goal.** A note reader or connected assistant sees, for a reference whose
referring note links to the target from its body text, the authored words
around that link, so they can judge how the note used the link without opening
it. This advances the seed's aim of showing enough of the authored reference
to judge whether to follow it.

**Scope.**

- Required behavior. When a referring note links to the target from its body
  text, its reference carries an excerpt: the text of the line that holds the
  link, with the link itself complete and at most 30 characters on each side.
  Where the line was cut, the excerpt shows "…". The excerpt is the authored
  text unchanged, markup included (owner decision, 2026-12-22). The web
  References section (note page and note context) shows it on the reference
  card in smaller gray text, and the retrieval focus note's `inboundReferences`
  entry (`get_note_graph` and `GET /notes/{id}/graph`) carries the same text.
- The excerpt is measured in characters, not words, because Japanese text has
  no spaces between words and the owner's largest notebook is Japanese.
- When the body links to the target more than once, the excerpt comes from the
  first of those links in the body. This holds for every authored form that
  resolves to the target: `[[Target]]`, `[[Target|shown text]]` and a note-ID
  link such as `[shown text](/n123)`.
- A referring note that links from a property and from its body shows both the
  property label and the excerpt. A relationship note that links to the target
  from its body gets an excerpt like any other note.
- Required restriction. When the line holds no letters or digits besides the
  link, for example a list item that is only the link, the reference carries
  no excerpt. The line would repeat the target's own title and add card height
  without information, the same reason the owner accepted for relationship
  note labels on 2026-11-17.
- Unchanged. Which references appear, their order, who may see them, the cap
  of 20 `inboundReferences` and the sampling stay as they are. Excerpts are not
  counted in the retrieval content token budget, like the links and property
  types beside them (owner decision, 2026-12-22). With 20 references that all
  have long lines this adds at most about 450 tokens for English text and
  about 1,300 for Japanese, by the app's own estimate. A reference whose
  referring note links only from a property carries no excerpt.
- Scope limits, each deliverable on its own later: an excerpt for a link held
  in a property value; excerpts for the second and later links in one body;
  the heading above the link's line; text from neighboring lines; showing the
  excerpt as rendered or plain text without markup; cutting at word
  boundaries; the Markdown focus context, retrieval path steps, outgoing links
  and attachment page references.

**Key examples.**

1. A short line. Other has the body line `See [[Target]].` → Target's
   References show Other with `See [[Target]].` in smaller gray text, and
   Target's `inboundReferences` entry for Other carries the same text.
2. A long line. Source has a body line with 100 characters before
   `[[Target|the verb]]` and 100 after → the excerpt is "…", the 30 characters
   before the link, `[[Target|the verb]]`, the 30 characters after, "…".
3. Japanese. Source has the body line `毎朝[[散歩]]をしてから仕事を始める。` →
   散歩's References show Source with the whole line.
4. Several links in the body. Source links `[[Target]]` in its second line and
   again in its ninth → the excerpt comes from the second line.
5. Only the link on the line. Source has the body line `- [[Target]]` under
   the heading `## Synonyms` → Target's References show Source with no excerpt.
6. Property and body. Source has `prerequisite: "[[Target]]"` and the body
   line `Learn [[Target]] first.` → the card shows "via its prerequisite" and
   `Learn [[Target]] first.`; the retrieval entry carries both.
7. Property only. Source has `prerequisite: "[[Target]]"` and no body link →
   "via its prerequisite" and no excerpt.
8. A note-ID link. Source has the body line
   `Compare with [the earlier form](/n123).` and note 123 is Target → Target's
   References show Source with that line.

**Evidence (2026-12-22).**

- Read in the code: the reference index holds one row per distinct authored
  link of a note and no position; reading references already loads each
  referring note's content and parses its frontmatter for property labels;
  the authored-reference parser finds each link's position in a text but does
  not return it. Retrieval lists up to 20 `inboundReferences` outside the
  content budget, and a referring note returned as a related note carries only
  the first 200 tokens of its content, which may not reach the link.
- Not observed: how many of the owner's references come from body text, and
  what those lines look like. The count on 2026-11-17 found about 60% of
  reference entries are relationship notes' `source` and `target`, which get
  no excerpt, so excerpts may show on a minority of cards. Counting needs a
  clone of the notebooks; the CLI on this machine was not logged in. After
  `donut login`, a script over `donut notebook clone 15` settles it.
- Strongest doubt. A link that sits alone in a list item under a heading
  (example 5) gets no excerpt, although the heading says how the link was
  used. If the count shows this form is common in body text, the heading scope
  limit is the next story to take.

**Alternatives considered.** One comparison against the goal and the limits
above:

- Excerpt around the link, cut by characters within its line (chosen). Works
  for both surfaces from one rule and for text without spaces.
- The citing sentence, as scholarly indexes show for each citation of a paper
  (the referring note is the citing paper, the target the cited paper, the
  sentence the citation context). Notes are often lists and tables without
  sentences, and sentence ends differ by language, so the line is used as the
  unit instead.
- The whole line or paragraph without a cut. Long lines make cards tall and
  retrieval unbounded.
- Open the referring note on demand from the card (a preview). Needs an action
  per reference and gives retrieval nothing.
- Retrieval only: move the related note's 200-token window to the link. Covers
  at most the 6 sampled referring notes, not the 20 listed, and nothing on the
  web.

**Architecture.** Stored note Markdown is authoritative
([ADR 0004](../../docs/adrs/0004-okf-compatible-notebook-markdown-accepted.md)),
so the excerpt is derived when references are read, beside the property
labels: for each referring note already found by live resolution, its body is
searched with the existing authored-reference parser for the first link with
the same identity as a reference that resolved to the target. The reference
index and its schema stay unchanged. Storing a position or excerpt in the
index was rejected: its rows are one per distinct link, and stored text would
go stale against the Markdown. One quality to confirm in planning: reading
references for a note with the most references seen (125) stays as responsive
as today.

- **Effort hypothesis.** S to M, medium confidence. One backend rule beside
  the property labels; both surfaces already carry per-reference detail.
- **Safe stopping point.** Each scope limit can be delivered on its own.

## Ordering and Scope Reduction

Neither story has a product prerequisite. If refinement finds that retrieval
needs a separate rollout, revisit the story boundary.

Property labels show on the web References section and the focus note's
`inboundReferences` only. Showing them in the Markdown focus context, retrieval
path steps, outgoing links or attachment page references, and grouping,
filtering or sorting references by property type, are not yet stories.

## When to Surface

Take up these stories when improving the evidence returned with note references.
See the [related learning and retrieval seed](SEED-073-learning-refinement-and-retrieval.md).
