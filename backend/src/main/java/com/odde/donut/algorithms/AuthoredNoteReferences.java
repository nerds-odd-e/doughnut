package com.odde.donut.algorithms;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;

/**
 * Extracts {@link AuthoredNoteReference} values from note content: wiki Portable-path targets and
 * recognized note-ID URLs (root-relative or absolute on the configured canonical origin).
 */
public final class AuthoredNoteReferences {

  private AuthoredNoteReferences() {}

  /**
   * Authored note references in document order: frontmatter scalar and list-item strings first,
   * then the body.
   */
  public static List<AuthoredNoteReference> inOccurrenceOrder(
      String content, CanonicalDonutOrigin canonicalOrigin) {
    if (content == null || content.isEmpty()) {
      return List.of();
    }
    return NoteContentMarkdown.splitLeadingFrontmatter(content)
        .map(lf -> {
          List<AuthoredNoteReference> refs = new ArrayList<>();
          for (String value : lf.frontmatter().supportedValueStringsInInsertionOrder()) {
            refs.addAll(fromMarkdownFragment(value, canonicalOrigin));
          }
          refs.addAll(fromMarkdownFragment(lf.body(), canonicalOrigin));
          return List.copyOf(refs);
        })
        .orElseGet(() -> fromMarkdownFragment(content, canonicalOrigin));
  }

  /**
   * First-occurrence unique references, keyed by {@link AuthoredNoteReference#sourceLocalKey()}.
   */
  public static List<AuthoredNoteReference> uniquePreserveOrder(List<AuthoredNoteReference> refs) {
    List<AuthoredNoteReference> out = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    for (AuthoredNoteReference ref : refs) {
      if (seen.add(ref.sourceLocalKey())) {
        out.add(ref);
      }
    }
    return List.copyOf(out);
  }

  /**
   * Distinct {@link PropertyKeyNaming#propertyType property types}, in authored key order, of the
   * frontmatter properties whose scalar value or any list item holds a link whose {@link
   * AuthoredNoteReference#sourceLocalKey()} is in {@code sourceLocalKeys}. On a relationship note
   * ({@code type: Relationship}) its structural keys name no type.
   */
  public static List<String> propertyTypesHolding(
      String content, Set<String> sourceLocalKeys, CanonicalDonutOrigin canonicalOrigin) {
    return NoteContentMarkdown.splitLeadingFrontmatter(content)
        .map(lf -> {
          Frontmatter frontmatter = lf.frontmatter();
          boolean relationshipNote = RelationshipNoteComposition.isRelationshipNote(frontmatter);
          Set<String> types = new LinkedHashSet<>();
          for (String key : frontmatter.keys()) {
            if (relationshipNote
                && PropertyKeyNaming.isRelationshipNoteStructuralPropertyKey(key)) {
              continue;
            }
            List<String> values =
                frontmatter
                    .getPropertyValueExact(key)
                    .map(FrontmatterPropertyValue::strings)
                    .orElse(List.of());
            if (values.stream()
                .flatMap(value -> fromMarkdownFragment(value, canonicalOrigin).stream())
                .anyMatch(ref -> sourceLocalKeys.contains(ref.sourceLocalKey()))) {
              types.add(PropertyKeyNaming.propertyType(key));
            }
          }
          return List.copyOf(types);
        })
        .orElse(List.of());
  }

  private static final int EXCERPT_SIDE_CHARACTERS = 30;

  /**
   * The complete first body link whose {@link AuthoredNoteReference#sourceLocalKey()} is in {@code
   * sourceLocalKeys}, with the authored text of its line on each side: at most {@value
   * #EXCERPT_SIDE_CHARACTERS} characters (code points) a side, "…" where a side was cut. Empty when
   * the body holds no such link, or when the whole text of that line outside the link holds no
   * letter or digit.
   */
  public static Optional<String> excerptOfFirstBodyLink(
      String content, Set<String> sourceLocalKeys, CanonicalDonutOrigin canonicalOrigin) {
    String body = NoteContentMarkdown.bodyWithoutLeadingFrontmatter(content);
    return hitsIn(body, canonicalOrigin).stream()
        .filter(hit -> sourceLocalKeys.contains(hit.ref().sourceLocalKey()))
        .findFirst()
        .flatMap(hit -> {
          int lineEnd = body.indexOf('\n', hit.end());
          String before = body.substring(body.lastIndexOf('\n', hit.start()) + 1, hit.start());
          String after = body.substring(hit.end(), lineEnd < 0 ? body.length() : lineEnd);
          if ((before + after).codePoints().noneMatch(Character::isLetterOrDigit)) {
            return Optional.empty();
          }
          return Optional.of(
              lastCharactersOf(before)
                  + body.substring(hit.start(), hit.end())
                  + firstCharactersOf(after));
        });
  }

  private static String lastCharactersOf(String text) {
    if (text.codePointCount(0, text.length()) <= EXCERPT_SIDE_CHARACTERS) {
      return text;
    }
    return "…" + text.substring(text.offsetByCodePoints(text.length(), -EXCERPT_SIDE_CHARACTERS));
  }

  private static String firstCharactersOf(String text) {
    if (text.codePointCount(0, text.length()) <= EXCERPT_SIDE_CHARACTERS) {
      return text;
    }
    return text.substring(0, text.offsetByCodePoints(0, EXCERPT_SIDE_CHARACTERS)) + "…";
  }

  /** Wiki Portable-path authored inners only, in first-occurrence unique order. */
  public static List<AuthoredNoteReference.WikiPortablePathTarget> uniqueWikiPortablePathTargets(
      String content) {
    List<AuthoredNoteReference.WikiPortablePathTarget> out = new ArrayList<>();
    for (AuthoredNoteReference ref :
        uniquePreserveOrder(inOccurrenceOrder(content, CanonicalDonutOrigin.production()))) {
      if (ref instanceof AuthoredNoteReference.WikiPortablePathTarget wiki) {
        out.add(wiki);
      }
    }
    return List.copyOf(out);
  }

  static List<AuthoredNoteReference> fromMarkdownFragment(
      String markdown, CanonicalDonutOrigin canonicalOrigin) {
    return hitsIn(markdown, canonicalOrigin).stream().map(Hit::ref).toList();
  }

  private record Hit(int start, int end, AuthoredNoteReference ref) {}

  /** Wiki and note-ID links of {@code markdown} with their positions, in document order. */
  private static List<Hit> hitsIn(String markdown, CanonicalDonutOrigin canonicalOrigin) {
    if (markdown == null || markdown.isEmpty()) {
      return List.of();
    }
    List<Hit> hits = new ArrayList<>();
    Matcher wiki = WikiLinkMarkdown.INNER_LINK_PATTERN.matcher(markdown);
    while (wiki.find()) {
      String inner = wiki.group(1).trim();
      if (!inner.isEmpty()) {
        hits.add(
            new Hit(
                wiki.start(),
                wiki.end(),
                AuthoredNoteReference.WikiPortablePathTarget.fromAuthoredInner(inner)));
      }
    }
    Matcher md = NoteIdUrl.MARKDOWN_LINK.matcher(markdown);
    while (md.find()) {
      NoteIdUrl.fromMarkdownLinkMatch(md.group(), md.group(1), md.group(2), canonicalOrigin)
          .ifPresent(url -> hits.add(new Hit(md.start(), md.end(), url)));
    }
    hits.sort(Comparator.comparingInt(Hit::start));
    return hits;
  }
}
