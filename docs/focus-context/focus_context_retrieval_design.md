# Focus context retrieval

Donut gathers **bounded context around one focus note** for AI features (question generation, conversation about a note, note automation, exports), for commissioned Learning Session Requests (multi-focus: retrieve per Session Item, then merge related notes into one `<related_notes>` block), and for the JSON `GET /api/notes/{note}/graph` surface.

## Model

- **Focus note** — Depth `0`. Always included; content may be truncated to a fixed token budget.
- **Related notes** — Reached by breadth-first expansion up to a configured **max depth** (default `2`), within a **related-note token budget** (default `2500`, overridable per graph request).

## Retrieval

Related notes come from three inclusion sources (retrieval mechanics only — not labelled on the payload):

1. **Outgoing wiki links** — Targets of `[[wiki link]]` from note content or YAML front matter.
2. **Inbound wiki references** — Other notes in scope that link to this title (resolved wiki-link index).
3. **Sampled folder peers** — Peers in the same folder or notebook root; not used as an expansion frontier.

Notes dedupe by internal id within each wiki depth: first proposal wins when the same note is proposed more than once.

**Per-depth sampling cap** (inbound wiki references per parent, and folder siblings per anchor) at graph depth:

| Depth | Max sampled per parent / anchor |
|-------|--------------------------------|
| 1     | 6                              |
| 2     | 2 (`floor(6 / 3)`)             |
| 3+    | 0 (stops)                      |

(`sampleCapAtGraphDepth(depth)` in code.)

When a `sampleSeed` is provided in `RetrievalConfig`, **inbound wiki reference** candidates for focus context are ordered deterministically in SQL (CRC32-based on referrer id and seed) before the cap is applied—repeatable across runs, not an in-memory Java shuffle of the full referrer list. Without a seed, the lowest referrer **id** order is used up to the cap.

The focus note's flat `inboundReferences` list (no token cost) is also capped at **20** using the same id- or seed-ordered capped query. Each entry's `referrerExcerpt` is outside the content token budget: the budget counts note `content` only.

For **folder siblings**, an anchor at wiki depth `d` uses `sampleCapAtGraphDepth(d + 1)` (same depth as related notes emitted from that anchor). The focus note's `sampleSiblings` URI list uses `sampleCapAtGraphDepth(1)`. Peers are loaded from the database already capped to that limit: without a seed they are the lowest **id** in the same folder or notebook root (after excluding the anchor, focus note, and wiki-claimed notes); with a seed they follow a deterministic **CRC32(id, seed)** order for the same exclusions—repeatable across runs, but not the same ordering as an in-memory Java shuffle of the full peer list.

## API shape (`FocusContextResult`)

- `focusNote` — `portablePath`, `notebook`, `title`, `folderPath`, `depth`, `outgoingLinks` and `sampleSiblings` (wiki-style URI strings), `inboundReferences` (entries of `link`, the wiki-style URI string of the referring note, and `referrerPropertyTypes`, the distinct property types, in authored key order, of the referring note's own properties whose values hold a link to the focus note, read from its frontmatter; a relationship note's `type`, `relation`, `source` and `target` give none; omitted when none; and `referrerExcerpt`, the referring note's first body link to the focus note with the authored text of its line around it, at most 30 characters a side with "…" where cut; omitted when its body holds no such link or that line holds no letters or digits besides the link), `content`, `contentTruncated`, optional `createdAt`.
- `relatedNotes` — Same core fields plus `depth`, `retrievalPath` (wiki URI chain), `createdAt`, `content`, `contentTruncated`.

Both note projections carry a qualified `portablePath` that can be passed unchanged
to MCP `read_note` for full content or `get_note_graph` for bounded context.
Generated navigation links and retrieval paths use the same address inside wiki
brackets, including the full folder trail or exact-root form when titles compete.

## Markdown rendering

For LLM prompts, the same retrieval result is rendered as an XML envelope with markdown metadata and fenced `donut-note-md` bodies (fence width chosen so note content cannot break out):

````markdown
<focus_context>
Purpose: Context around the focus note for AI use.
Max depth: 1

<focus_note>
Title: My Title
Notebook: My Notebook
Folder: path/here
Depth: 0

```donut-note-md
note body (may include frontmatter)
```
</focus_note>

<retrieved_note>
Title: Related
…

```donut-note-md
…
```
</retrieved_note>
</focus_context>
````

## Focused note export

Export Note Data uses the note's highlighted property or list item. The report
retains surrounding focus context and readable wiki-link targets. A property-only
list selection covers the whole property; an item selection preserves its exact
raw value and one-based occurrence among equal values. Equal values share quiz
history even when the report identifies a particular occurrence.

The optional recent-question appendix contains up to ten distinct questions
attributed through saved recall-prompt/tracker links to the exact authored key
and, for an item, its exact raw value. Unanswered prompts remain eligible. Filter
before ordering by question creation time and ID, newest first. Shared questions
include choices and Donut's answer key; only the current learner's latest own
answer is included, ordered by answer time and ID. The complete appendix sits
outside the note-body token budget, and its checkbox is unchecked by default.

Without a highlight, export retains whole-note questions, including questions
without recall links. An unresolved key, raw value or occurrence returns an
actionable error and unavailable copy/download controls. Close export, select an
existing focus or clear the highlight, then reopen to recover.

## Code

- `com.odde.donut.services.focusContext.FocusContextRetrievalService`
- `com.odde.donut.services.focusContext.FocusContextMarkdownRenderer`
- `ApproximateUtf8TokenBudget` — shared UTF-8 byte / token estimate for truncation.
