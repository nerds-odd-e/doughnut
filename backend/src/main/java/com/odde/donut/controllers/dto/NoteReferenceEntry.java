package com.odde.donut.controllers.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.Optional;

/**
 * One References entry: the referring note's topology plus the property types the referring note
 * holds its reference(s) to the target in. {@code propertyTypes} is null (omitted) when the
 * reference is held by no property value (a body-only link, or a relationship note's structural
 * keys). {@code excerpt} is null (omitted) when the referring note's body holds no link to the
 * target, or the line of its first such link holds no letters or digits besides the link.
 */
public record NoteReferenceEntry(
    @JsonUnwrapped NoteTopology noteTopology,
    @Schema(
            description =
                "Distinct property types (key without numeric suffix), in the referring note's"
                    + " authored order, of the referring note's properties that link to the"
                    + " target. Omitted when none.")
        List<String> propertyTypes,
    @Schema(
            description =
                "The referring note's first body link to the target with the authored text of"
                    + " its line around it: at most 30 characters a side, an ellipsis where cut."
                    + " Omitted when its body holds no such link or that line holds no letters"
                    + " or digits besides the link.")
        String excerpt) {

  public static NoteReferenceEntry of(
      NoteTopology noteTopology, List<String> propertyTypes, Optional<String> excerpt) {
    return new NoteReferenceEntry(
        noteTopology, propertyTypes.isEmpty() ? null : propertyTypes, excerpt.orElse(null));
  }
}
