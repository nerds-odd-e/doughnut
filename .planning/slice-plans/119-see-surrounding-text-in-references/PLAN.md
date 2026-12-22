# See surrounding text in references

**Source:** [See surrounding text in references](../../seeds/SEED-131-reference-details.md#see-surrounding-text-in-references)
**Identity:** SEED-131#see-surrounding-text-in-references

## Goal and scope

A reference whose referring note links to the target from its body text
carries an excerpt: the link's line, the link complete, at most 30 characters
on each side, "…" where the line was cut, authored text unchanged. The web
References section (note page and note context) shows it on the card in
smaller gray text; the retrieval focus note's `inboundReferences` entries
(`get_note_graph` and `GET /notes/{id}/graph`) carry the same text.

- Exclusions (the story's scope limits): excerpts for property-value links,
  for second and later body links, headings, neighboring lines, rendered or
  plain text, word-boundary cuts, the Markdown focus context, retrieval path
  steps, outgoing links and attachment page references.
- Unchanged: which references appear, their order, visibility, the cap of 20
  `inboundReferences`, sampling, the property labels, and the retrieval
  content token budget (excerpts are not counted in it).

## Architecture

The excerpt is derived when references are read, beside the property types
([ADR 0004](../../../docs/adrs/0004-okf-compatible-notebook-markdown-accepted.md):
stored Markdown is authoritative). `AuthoredNoteReferenceInboundFacade`
already builds each `InboundReference` from the referring note's loaded
content and the identities (`sourceLocalKey`) of its links that resolved to
the target, and calls `AuthoredNoteReferences.propertyTypesHolding` with them.
The excerpt is one more function of the same two inputs in
`AuthoredNoteReferences`, reading the body instead of the frontmatter, and one
more value on `InboundReference`. Both surfaces read `InboundReference`, so
the rule exists once. The reference index, its schema and its queries do not
change. PFE: no existing excerpt or snippet rule was found in the backend
(`ApproximateUtf8TokenBudget` cuts from the start of a text by bytes, a
different job). No North Star topic governs this work and none is added.

Field names: `excerpt` on the web `NoteReferenceEntry`; `referrerExcerpt` on
the retrieval `FocusContextInboundReference`, matching
`referrerPropertyTypes`. Both are omitted when there is no excerpt.

## Outside-in proof

| Promise (story example) | Slice | Proof |
| --- | --- | --- |
| Body link's line shown on the card (1) | 1 | E2E scenario in `e2e_test/features/note_topology/property_wiki_link.feature`: "RefTypes Other" shows `See [[RefTypes Target]].`; mounted `frontend/tests/notes/NoteReferences.spec.ts` for the smaller gray text |
| Japanese line (3), first of several body links (4), note-ID link (8), `[[Target\|shown]]` form | 1 | `NoteRealmReferenceEntryTest` cases through `NoteRealmService.build` |
| Property and body show both (6); property only shows no excerpt (7) | 1 | `NoteRealmReferenceEntryTest`; E2E "RefTypes Source" has no excerpt |
| Note page and note context both show it | 1 | Both read `NoteRealmService.build` (premise 3); mounted spec on `NoteReferences` |
| Long line cut to 30 characters each side with "…" (2) | 2 | `NoteRealmReferenceEntryTest` through `NoteRealmService.build`, including a line cut on one side only |
| Line with only the link gives no excerpt (5) | 3 | `NoteRealmReferenceEntryTest`: `- [[Target]]` gives none; a line with other letters still gives one |
| `inboundReferences` entry carries the same text (1, 6) | 4 | `NoteControllerGraphTests` (`GET /notes/{id}/graph`) and `GraphNavigationMcpEndpointTest` (`get_note_graph`) |
| Cap of 20 and content budget unchanged | 4 | Existing graph tests stay green |

Each slice's implementer also applies the
[changed-effect proof](../../../.claude/skills/dough-story-refinement/references/executable-proof.md#choose-proof-from-the-changed-effect)
rows for an added response field (search for whole readers of reference
entries and of `inboundReferences` entries) and for a changed type (typecheck
of importers of the generated `NoteReferenceEntry`).

## Decisive premises and observations

Observed by reading at `f03772aded` on 2026-12-22 unless noted.

| Premise / consuming operation | Observation, result and limits | Owner |
| --- | --- | --- |
| 1. The parser finds each link's position in a text, and the body is separable from frontmatter / slice 1 excerpt rule | `AuthoredNoteReferences.fromMarkdownFragment` records `Hit(start, ref)` for wiki and note-ID links and discards `start` on return; `NoteContentMarkdown.splitLeadingFrontmatter(...).body()` is what `inOccurrenceOrder` parses. Run 2026-12-22 at `f03772aded`: `CURSOR_DEV=true nix develop -c pnpm backend:test:worktree --tests '*AuthoredNoteReferencesTest'` passed, including `inOccurrenceOrder_emitsWikiAndRootRelativeNoteIdUrlsInDocumentOrder`, which holds only because both link forms are ordered by their start position in one text. The position is not yet returned to callers; slice 1 adds that. | slice 1 |
| 2. The referring note's content and the resolved link identities are in memory where references are built / slice 1 adds no query | `distinctInboundReferencesForViewer` passes `referrer.getContent()` and `sourceLocalKeysByReferrerId` to `propertyTypesHolding`. The excerpt uses the same arguments, so the added work is one pattern match over a loaded string per referring note; this is why responsiveness for a note with 125 references is not measured separately. | slice 1 |
| 3. Note page and note context both show `NoteRealmService.build`'s references / slice 1 web proof | Retained: sibling plan 103 source review, row 15, at `c22450e950` (2026-11-17). `NoteRealmService`, `NoteReferences.vue` and `Card.vue` have no commit since. | slice 1 |
| 4. The References E2E route runs and selects a card by referring note title / slice 1 E2E | Retained: `property_wiki_link.feature` passed 12 of 12 at `c22450e950` (2026-11-17), with the step `I should see {string} labelled {string} in the References section` using `referenceCard(title)`. Feature, steps and components have no commit since. Observed in slice 1 on 2026-12-22: the feature passed 12 of 12 with the excerpt steps. | slice 1 |
| 5. Both retrieval routes build entries from `InboundReference` / slice 4 | `FocusContextRetrievalService` maps `sampledInboundReferencesForFocusContext` results with `FocusContextInboundReference.of(link, inbound.propertyTypes())`; both existing property-type tests named in the proof table read that entry. | slice 4 |

## Slices

### 1. Reference cards show the line of a body link

Type: Behavior
Status: done
Proof: story examples 1, 3, 4, 6, 7, 8 as mapped above.

Behavior: Other's body has the line `See [[Target]].` → a reader opens Target
→ Other's reference card shows `See [[Target]].` in smaller gray text under
the title (and under "via its …" when there is one). The excerpt is the line
of the first body link whose identity resolved to the target; a referring
note with no such body link has none. Includes the `excerpt` field on
`NoteReferenceEntry`, API regeneration, the card line, and the frontend
`referencing` fixture gaining an excerpt.

Interim behavior: lines are shown whole until slice 2, and a line holding only
the link is shown until slice 3.

### 2. Long lines are cut around the link

Type: Behavior
Status: done
Proof: story example 2.

Behavior: a body line has 100 characters before `[[Target|the verb]]` and 100
after → the excerpt is "…", the 30 characters before, the complete link, the
30 characters after, "…". A side with 30 characters or fewer is kept whole
with no "…".

### 3. A line that holds only the link gives no excerpt

Type: Behavior
Status: done
Proof: story example 5.

Behavior: Source's first body link to Target is the line `- [[Target]]` → the
reference has no excerpt, on the card and in the response. A line with any
letter or digit outside the link keeps its excerpt.

Carried from slice 2's refactor pass: the `excerpt` description on
`NoteReferenceEntry` still says "the authored line"; this slice corrects the
whole description (the cut and the omission rule) with one API regeneration.

### 4. Retrieval references carry the excerpt

Type: Behavior
Status: done
Proof: story examples 1 and 6 on both retrieval routes.

Behavior: Other's body has `See [[Target]].` → an assistant calls
`get_note_graph` (or a client `GET /notes/{id}/graph`) for Target → the
`inboundReferences` entry for Other carries `referrerExcerpt:
"See [[Target]]."`; an entry without a body link omits the field. Updates the
`get_note_graph` tool description and
`docs/focus-context/focus_context_retrieval_design.md`, including that
excerpts are outside the content token budget.

## Execution complete

Product advice: no backlog change. The review found the excerpt rule in one
place (`AuthoredNoteReferences.excerptOfFirstBodyLink`), read by both surfaces
through `InboundReference`, and no correction is planned. The story's own
open evidence still stands: how many of the owner's references come from body
text was not counted, and a link alone in a list item under a heading gets no
excerpt. Count those lines over a clone of notebook 15 before taking any of the
story's scope limits; if link-only list items are common, the heading above
the link is the next one to take. Process review is deferred into wrap-up.

## Story obligations

### G1. Excerpt of a link whose markup spans a line break
Reported: slice 1 — "a link whose markup spans a line break yields only the line where it starts."
Story clause: "with the link itself complete"
Disposition: proved by slice 2: `NoteRealmReferenceEntryTest.Excerpt.keeps_complete_a_link_whose_markup_spans_a_line_break`

### G2. Lines are shown whole
Reported: slice 1 — "Interims as planned: whole lines (slice 2)"
Story clause: "at most 30 characters on each side"
Disposition: proved by slice 2: `NoteRealmReferenceEntryTest.Excerpt` cases `cuts_a_long_line_to_30_characters_on_each_side_of_the_link`, `keeps_whole_a_side_of_30_characters_beside_a_cut_side` and `counts_a_surrogate_pair_as_one_character_and_never_splits_it`

### G3. A line holding only the link still gets an excerpt
Reported: slice 1 — "link-only lines still get an excerpt (slice 3)"
Story clause: "the reference carries no excerpt"
Disposition: proved by slice 3: `NoteRealmReferenceEntryTest.Excerpt.is_absent_when_the_line_of_the_first_body_link_holds_only_the_link`

### G4. A line ending in a carriage return keeps it
Reported: slice 1 — "a `\r\n` line would keep its `\r` in the excerpt"
Story clause: "The excerpt is the authored text unchanged"
Disposition: no user cost "the authored words around that link": the carriage return is authored whitespace at the end of the excerpt; the card's paragraph collapses it when rendered (`Card.vue`), and the response carries it as one whitespace character after the words, so the reader and the assistant see the same words either way.

### G5. A link spanning a line break carries the line break in its excerpt
Reported: slice 2 — "The excerpt of a link spanning a line break carries that line break inside the link (authored text unchanged). How the card renders it was not observed in a browser."
Story clause: "The excerpt is the authored text unchanged"
Disposition: no user cost "the authored words around that link": the card shows the excerpt as text in a paragraph (`Card.vue`, `data-reference-excerpt`), where a line break is collapsed to a space, so the reader sees the same words; the response carries the authored characters.

### G6. A line holding the link and another link keeps its excerpt
Reported: slice 3 — "a second link on the same line counts as text outside the link, so `- [[Target]] [[Other]]` keeps its excerpt."
Story clause: "When the line holds no letters or digits besides the link"
Disposition: no user cost "the authored words around that link": the other link's letters are letters besides the link, so the story's rule keeps the excerpt (`AuthoredNoteReferences.excerptOfFirstBodyLink` reads all line text outside the first link); the card and the response then show which other note stands beside the target, which the target's own title does not say.

### G7. The HTTP graph route's omission is observed on the response object
Reported: slice 4 — "HTTP omission is observed as a null DTO value, not as absent JSON."
Story clause: "A reference whose referring note links only from a property carries no excerpt"
Disposition: proved by slice 4: `GraphNavigationMcpEndpointTest.inboundReferenceOfAPropertyOnlyLinkOmitsTheExcerpt` observes the field absent in JSON; `GET /notes/{id}/graph` serializes the same `FocusContextInboundReference` record, whose class-level `@JsonInclude(NON_NULL)` omits the null that `NoteControllerGraphTests.inboundReferenceOfAPropertyOnlyLinkHasNoExcerpt` observes.

### G8. Property and body together is observed on one retrieval route
Reported: slice 4 — "Example 6 is proved on the HTTP route only"
Story clause: "the retrieval entry carries both"
Disposition: proved by slice 4: `NoteControllerGraphTests.inboundReferenceCarriesBothThePropertyTypesAndTheLineOfTheBodyLink`; both routes return the entries `FocusContextRetrievalService` builds with `FocusContextInboundReference.of(link, propertyTypes, excerpt)`, and the `get_note_graph` test observes an excerpt and property types from that same builder.

## Current decisions

- Excerpt text is authored text unchanged; excerpts are not counted in the
  retrieval content token budget (owner, 2026-12-22).
- Characters are counted as the user sees them: a cut never splits a
  surrogate pair.
- API descriptions stay ASCII: generation wrote "…" in a `@Schema`
  description as mojibake into `open_api_docs.yaml` and `types.gen.ts`
  (slice 3, `s3-generate.log`); slice 4's `referrerExcerpt` description says
  "an ellipsis".

## Refinement and concerns

Slice-plan refinement was not needed: four slices, each one rule or one
surface with its own proof, all extending one function and one value. This
review identified no remaining slice-specific concern.
