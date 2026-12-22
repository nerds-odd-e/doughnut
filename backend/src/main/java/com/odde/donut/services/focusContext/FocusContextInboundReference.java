package com.odde.donut.services.focusContext;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.Optional;

/**
 * One entry of the focus note's {@code inboundReferences}: the wiki link that selects the referring
 * note, plus the property types of the referring note's properties that hold its link to the focus
 * note. {@code referrerPropertyTypes} is null (omitted) when no property value holds the link (a
 * body-only link, or a relationship note's structural keys). {@code referrerExcerpt} is null
 * (omitted) when the referring note's body holds no link to the focus note, or the line of its
 * first such link holds no letters or digits besides the link.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record FocusContextInboundReference(
    @Schema(description = "Wiki-style link string that selects the referring note.") String link,
    @Schema(
            description =
                "Distinct property types (key without numeric suffix), in authored order, of the"
                    + " referring note's own properties that link to the focus note. Omitted when"
                    + " none.")
        List<String> referrerPropertyTypes,
    @Schema(
            description =
                "The referring note's first body link to the focus note with the authored text of"
                    + " its line around it: at most 30 characters a side, an ellipsis where cut."
                    + " Omitted when its body holds no such link or that line holds no letters"
                    + " or digits besides the link.")
        String referrerExcerpt) {

  public static FocusContextInboundReference of(
      String link, List<String> referrerPropertyTypes, Optional<String> referrerExcerpt) {
    return new FocusContextInboundReference(
        link,
        referrerPropertyTypes.isEmpty() ? null : referrerPropertyTypes,
        referrerExcerpt.orElse(null));
  }
}
