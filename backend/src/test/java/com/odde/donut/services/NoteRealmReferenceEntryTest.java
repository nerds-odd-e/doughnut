package com.odde.donut.services;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;

import com.odde.donut.controllers.dto.NoteReferenceEntry;
import com.odde.donut.entities.Note;
import com.odde.donut.entities.Notebook;
import com.odde.donut.entities.User;
import com.odde.donut.testability.RelationshipNoteMarkdown;
import com.odde.donut.testability.SpringTestBase;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;

/** What a References entry of {@link NoteRealmService#build} carries about its referring note. */
class NoteRealmReferenceEntryTest extends SpringTestBase {
  @Autowired NoteRealmService noteRealmService;

  User user;
  Notebook notebook;
  Note target;

  @BeforeEach
  void targetInNotebook() {
    user = makeMe.aUser().please();
    notebook = makeMe.aNotebook().creatorAndOwner(user).please();
    target = makeMe.aNote().title("Target").notebook(notebook).please();
  }

  private void sourceAuthoring(String content) {
    Note source = makeMe.aNote().title("Source").notebook(notebook).please();
    makeMe.authorReferencingContent(source, content);
  }

  private NoteReferenceEntry theReferenceTo(Note referenced) {
    var references = noteRealmService.build(referenced, user).getReferences();
    assertThat(references, hasSize(1));
    return references.getFirst();
  }

  @Nested
  class PropertyTypes {
    @Test
    void lists_the_property_type_holding_the_link() {
      sourceAuthoring("---\nprerequisite: \"[[Target]]\"\n---\n");

      assertThat(
          noteRealmService.build(target, user).getReferences().getFirst().propertyTypes(),
          contains("prerequisite"));
    }

    @Test
    void lists_each_distinct_type_once_in_authored_order() {
      sourceAuthoring(
          "---\nrelated:\n  - \"[[Target]]\"\nprerequisite: \"[[Target]]\"\n"
              + "prerequisite 2: \"[[Target]]\"\n---\nAlso [[Target]] in body.\n");

      var references = noteRealmService.build(target, user).getReferences();
      assertThat(references, hasSize(1));
      assertThat(references.getFirst().propertyTypes(), contains("related", "prerequisite"));
    }

    @Test
    void omits_types_for_a_body_link() {
      sourceAuthoring("Links to [[Target]] in body.\n");

      assertThat(
          noteRealmService.build(target, user).getReferences().getFirst().propertyTypes(),
          nullValue());
    }

    private List<String> typesOnReferenceTo(Note referenced) {
      return theReferenceTo(referenced).propertyTypes();
    }

    @Test
    void labels_every_link_a_value_holds() {
      Note other = makeMe.aNote().title("Other").notebook(notebook).please();
      sourceAuthoring("---\nsee also: \"[[Other]] and [[Target]]\"\n---\n");

      assertThat(typesOnReferenceTo(other), contains("see also"));
      assertThat(typesOnReferenceTo(target), contains("see also"));
    }

    @Test
    void labels_any_key() {
      sourceAuthoring("---\noverlaps:\n  - \"[[Target]]\"\n---\n");

      assertThat(typesOnReferenceTo(target), contains("overlaps"));
    }

    @Test
    void labels_a_list_item_of_any_length() {
      sourceAuthoring("---\nnotes:\n  - \"" + "x".repeat(300) + " [[Target]]\"\n---\n");

      assertThat(typesOnReferenceTo(target), contains("notes"));
    }

    @Test
    void labels_the_example_of_family_in_canonical_form() {
      sourceAuthoring("---\nan example of: \"[[Target]]\"\n---\n");

      assertThat(typesOnReferenceTo(target), contains("example of"));
    }

    @Test
    void labels_relationship_keys_on_an_ordinary_note() {
      sourceAuthoring("---\nsource: \"[[Target]]\"\n---\n");

      assertThat(typesOnReferenceTo(target), contains("source"));
    }

    @Test
    void omits_a_property_that_links_elsewhere() {
      Note other = makeMe.aNote().title("Other").notebook(notebook).please();
      sourceAuthoring("---\nprerequisite: \"[[Other]]\"\n---\nSee [[Target]].\n");

      assertThat(typesOnReferenceTo(other), contains("prerequisite"));
      assertThat(typesOnReferenceTo(target), nullValue());
    }

    @Test
    void omits_types_for_a_relationship_notes_endpoints() {
      Note subject = makeMe.aNote().title("Subject").notebook(notebook).please();
      Note relation = makeMe.aNote().notebook(notebook).please();
      makeMe.authorReferencingContent(
          relation,
          RelationshipNoteMarkdown.forEndpoints(relation, "derives from", subject, target, null));

      assertThat(typesOnReferenceTo(subject), nullValue());
      assertThat(typesOnReferenceTo(target), nullValue());
    }
  }

  @Nested
  class Excerpt {
    private String excerptOnReferenceTo(Note referenced, String sourceContent) {
      sourceAuthoring(sourceContent);
      return theReferenceTo(referenced).excerpt();
    }

    @Test
    void is_the_whole_line_of_a_body_link_in_text_without_spaces() {
      Note walk = makeMe.aNote().title("散歩").notebook(notebook).please();

      assertThat(
          excerptOnReferenceTo(walk, "朝の習慣\n毎朝[[散歩]]をしてから仕事を始める。\n夜は読書。\n"),
          equalTo("毎朝[[散歩]]をしてから仕事を始める。"));
    }

    @Test
    void comes_from_the_first_of_several_body_links() {
      assertThat(
          excerptOnReferenceTo(
              target,
              "Line 1\nSecond mentions [[Target]] here.\n3\n4\n5\n6\n7\n8\n"
                  + "Ninth mentions [[Target]] again.\n"),
          equalTo("Second mentions [[Target]] here."));
    }

    @Test
    void is_the_line_of_a_note_id_link() {
      String line = "Compare with [the earlier form](/n" + target.getId() + ").";

      assertThat(excerptOnReferenceTo(target, "Intro.\n" + line + "\n"), equalTo(line));
    }

    @Test
    void is_the_line_of_a_link_with_shown_text() {
      assertThat(
          excerptOnReferenceTo(target, "Read [[Target|shown]] next."),
          equalTo("Read [[Target|shown]] next."));
    }

    @Test
    void cuts_a_long_line_to_30_characters_on_each_side_of_the_link() {
      String link = "[[Target|the verb]]";

      assertThat(
          excerptOnReferenceTo(
              target, "a".repeat(70) + "b".repeat(30) + link + "c".repeat(30) + "d".repeat(70)),
          equalTo("…" + "b".repeat(30) + link + "c".repeat(30) + "…"));
    }

    @Test
    void keeps_whole_a_side_of_30_characters_beside_a_cut_side() {
      assertThat(
          excerptOnReferenceTo(target, "b".repeat(30) + "[[Target]]" + "c".repeat(31)),
          equalTo("b".repeat(30) + "[[Target]]" + "c".repeat(30) + "…"));
    }

    @Test
    void counts_a_surrogate_pair_as_one_character_and_never_splits_it() {
      String thirty = "😀".repeat(30);

      assertThat(
          excerptOnReferenceTo(target, "x😀" + thirty + "[[Target]]" + thirty + "😀x"),
          equalTo("…" + thirty + "[[Target]]" + thirty + "…"));
    }

    @Test
    void keeps_complete_a_link_whose_markup_spans_a_line_break() {
      assertThat(
          excerptOnReferenceTo(target, "Intro.\nRead [[Target|shown\ntext]] next.\nOutro.\n"),
          equalTo("Read [[Target|shown\ntext]] next."));
    }

    @Test
    void accompanies_the_property_type_when_property_and_body_both_link() {
      sourceAuthoring("---\nprerequisite: \"[[Target]]\"\n---\nLearn [[Target]] first.\n");

      var reference = noteRealmService.build(target, user).getReferences().getFirst();
      assertThat(reference.propertyTypes(), contains("prerequisite"));
      assertThat(reference.excerpt(), equalTo("Learn [[Target]] first."));
    }

    @Test
    void is_absent_when_only_a_property_links() {
      assertThat(
          excerptOnReferenceTo(target, "---\nprerequisite: \"[[Target]]\"\n---\nSource body.\n"),
          nullValue());
    }

    @Test
    void is_absent_when_the_line_of_the_first_body_link_holds_only_the_link() {
      assertThat(
          excerptOnReferenceTo(target, "## Synonyms\n- [[Target]]\nAlso [[Target]] here.\n"),
          nullValue());
    }

    @ParameterizedTest
    @ValueSource(strings = {"- see [[Target]]", "- [[Target]] 2", "・[[Target]]と"})
    void is_kept_when_the_line_holds_a_letter_or_digit_besides_the_link(String line) {
      assertThat(excerptOnReferenceTo(target, "## Synonyms\n" + line + "\n"), equalTo(line));
    }
  }
}
