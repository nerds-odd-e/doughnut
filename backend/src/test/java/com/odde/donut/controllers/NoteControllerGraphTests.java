package com.odde.donut.controllers;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.odde.donut.entities.Note;
import com.odde.donut.exceptions.UnexpectedNoAccessRightException;
import com.odde.donut.services.focusContext.FocusContextInboundReference;
import com.odde.donut.services.focusContext.FocusContextResult;
import com.odde.donut.testability.RelationshipNoteMarkdown;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class NoteControllerGraphTests extends ControllerTestBase {
  @Autowired NoteController controller;

  Note rootNote;

  @BeforeEach
  void setup() {
    currentUser.setUser(makeMe.aUser().please());
    rootNote = makeMe.aNote("Root").notebookOwnedBy(currentUser.getUser()).please();
  }

  @Test
  void shouldReturnGraphWithFocusNoteMetadata() throws UnexpectedNoAccessRightException {
    FocusContextResult result = controller.getGraph(rootNote, 5000);

    assertThat(result.getFocusNote().getNotebook(), equalTo(rootNote.getNotebook().getName()));
    assertThat(result.getFocusNote().getDepth(), equalTo(0));
    assertThat(result.getFocusNote().getOutgoingLinks(), is(notNullValue()));
  }

  @Test
  void shouldRespectCustomTokenLimit() throws UnexpectedNoAccessRightException {
    makeMe.aNote("Child").underSameNotebookAs(rootNote).please();
    FocusContextResult result = controller.getGraph(rootNote, 1);
    assertThat(result.getRelatedNotes(), is(empty()));
  }

  @Test
  void relatedNotesExposeDepthAndPath() throws UnexpectedNoAccessRightException {
    makeMe.aNote("Linked").underSameNotebookAs(rootNote).content("See [[Root]]").please();

    FocusContextResult result = controller.getGraph(rootNote, 5000);
    assertThat(result.getRelatedNotes(), is(not(empty())));
    var related = result.getRelatedNotes().getFirst();
    assertThat(related.getDepth(), greaterThan(0));
    assertThat(related.getRetrievalPath(), is(notNullValue()));
  }

  @Test
  void inboundReferencesCarryTheReferringNotesPropertyTypes()
      throws UnexpectedNoAccessRightException {
    Note source = makeMe.aNote("Source").underSameNotebookAs(rootNote).please();
    makeMe.authorReferencingContent(source, "---\nsee also: \"[[Elsewhere]] and [[Root]]\"\n---\n");
    Note relation = makeMe.aNote("Relation").underSameNotebookAs(rootNote).please();
    makeMe.authorReferencingContent(
        relation,
        RelationshipNoteMarkdown.forEndpoints(relation, "derives from", source, rootNote, null));

    List<FocusContextInboundReference> inbound =
        controller.getGraph(rootNote, 5000).getFocusNote().getInboundReferences();

    assertThat(inbound, hasSize(2));
    assertThat(inbound.get(0).referrerPropertyTypes(), contains("see also"));
    assertThat(inbound.get(1).referrerPropertyTypes(), nullValue());
  }

  @Test
  void inboundReferenceCarriesTheLineOfTheReferringNotesBodyLink()
      throws UnexpectedNoAccessRightException {
    assertThat(
        inboundReferenceFromNoteAuthored("See [[Root]].").referrerExcerpt(),
        equalTo("See [[Root]]."));
  }

  @Test
  void inboundReferenceCarriesBothThePropertyTypesAndTheLineOfTheBodyLink()
      throws UnexpectedNoAccessRightException {
    FocusContextInboundReference inbound =
        inboundReferenceFromNoteAuthored(
            "---\nprerequisite: \"[[Root]]\"\n---\nLearn [[Root]] first.");

    assertThat(inbound.referrerExcerpt(), equalTo("Learn [[Root]] first."));
    assertThat(inbound.referrerPropertyTypes(), contains("prerequisite"));
  }

  @Test
  void inboundReferenceOfAPropertyOnlyLinkHasNoExcerpt() throws UnexpectedNoAccessRightException {
    assertThat(
        inboundReferenceFromNoteAuthored("---\nsee also: \"[[Root]]\"\n---\n").referrerExcerpt(),
        nullValue());
  }

  @Test
  void shouldNotAllowAccessToUnauthorizedNotes() {
    Note unauthorizedNote = makeMe.aNote().notebookOwnedBy(makeMe.aUser().please()).please();
    assertThrows(
        UnexpectedNoAccessRightException.class, () -> controller.getGraph(unauthorizedNote, 5000));
  }

  private FocusContextInboundReference inboundReferenceFromNoteAuthored(String content)
      throws UnexpectedNoAccessRightException {
    Note referrer = makeMe.aNote("Referrer").underSameNotebookAs(rootNote).please();
    makeMe.authorReferencingContent(referrer, content);
    return controller.getGraph(rootNote, 5000).getFocusNote().getInboundReferences().getFirst();
  }
}
