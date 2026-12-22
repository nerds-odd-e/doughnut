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

## Ordering and Scope Reduction

Property labels and body-link excerpts show on the web References section and
the focus note's `inboundReferences` only. These are not yet stories:

- property labels in the Markdown focus context, retrieval path steps, outgoing
  links or attachment page references, and grouping, filtering or sorting
  references by property type;
- an excerpt for a link held in a property value, for the second and later
  links in one body, the heading above the link's line, text from neighboring
  lines, the excerpt as rendered or plain text without markup, cuts at word
  boundaries, and excerpts in the Markdown focus context, retrieval path steps,
  outgoing links and attachment page references.

Not observed (2026-12-22): how many of the owner's references come from body
text and what those lines look like. A link alone in a list item under a
heading gets no excerpt, although the heading says how the link was used. A
script over a clone of notebook 15 settles the count; if that form is common,
the heading above the link is the next one to take.

## When to Surface

Take up these stories when improving the evidence returned with note references.
See the [related learning and retrieval seed](SEED-073-learning-refinement-and-retrieval.md).
