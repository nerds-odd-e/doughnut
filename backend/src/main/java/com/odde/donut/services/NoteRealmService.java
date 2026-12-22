package com.odde.donut.services;

import com.odde.donut.algorithms.Frontmatter;
import com.odde.donut.algorithms.FrontmatterQuestionGenerationInstruction;
import com.odde.donut.algorithms.NoteContentMarkdown;
import com.odde.donut.controllers.dto.FolderTrailSegment;
import com.odde.donut.controllers.dto.NoteRealm;
import com.odde.donut.controllers.dto.NoteReferenceEntry;
import com.odde.donut.controllers.dto.RealmNotebookSidebar;
import com.odde.donut.entities.Folder;
import com.odde.donut.entities.Note;
import com.odde.donut.entities.Notebook;
import com.odde.donut.entities.User;
import com.odde.donut.entities.repositories.AuthoredNoteReferenceInboundFacade;
import com.odde.donut.entities.repositories.NoteRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class NoteRealmService {

  /** Canonical `title_pattern` first; legacy camelCase supported for existing notes. */
  private static final List<String> TITLE_PATTERN_KEYS = List.of("title_pattern", "titlePattern");

  private final NoteReferenceService noteReferenceService;
  private final NoteRepository noteRepository;
  private final NotebookCatalogService notebookCatalogService;

  public NoteRealmService(
      NoteReferenceService noteReferenceService,
      NoteRepository noteRepository,
      NotebookCatalogService notebookCatalogService) {
    this.noteReferenceService = noteReferenceService;
    this.noteRepository = noteRepository;
    this.notebookCatalogService = notebookCatalogService;
  }

  public NoteRealm build(Note note, User viewer) {
    Note focus = hydrateNote(note);
    var wikiLinks = noteReferenceService.wikiLinksForViewer(focus, viewer);
    NoteRealm realm = new NoteRealm(focus, wikiLinks);
    var inbound = noteReferenceService.inboundReferencesForViewer(focus, viewer);
    Map<Integer, Note> hydratedReferrers =
        hydratedNotesById(
            inbound.stream()
                .map(AuthoredNoteReferenceInboundFacade.InboundReference::referrer)
                .toList());
    realm.setReferences(
        inbound.stream()
            .map(reference ->
                NoteReferenceEntry.of(
                    hydratedReferrers
                        .getOrDefault(reference.referrer().getId(), reference.referrer())
                        .getNoteTopology(),
                    reference.propertyTypes(),
                    reference.excerpt()))
            .toList());
    RealmNotebookSidebar sidebar = realm.sidebar();
    sidebar.setNotebookRealm(notebookCatalogService.notebookRealmFor(focus.getNotebook(), viewer));
    sidebar.setAncestorFolders(FolderTrailSegment.of(focus.folderTrailFromRoot()));
    sidebar.setScopedReadmeContent(resolveScopedReadmeContentForNote(focus));
    return realm;
  }

  public String resolveScopedReadmeContentForFolder(Folder folder) {
    if (folder.getNotebook() == null) {
      return null;
    }
    return resolveScopedReadmeContent(folder.trailFromRoot(), folder.getNotebook());
  }

  /**
   * Every distinct {@code question_generation_instruction} on the trail to {@code focus}, each
   * rendered as a source-labeled block. Order: notebook readme, folders outermost → innermost, then
   * the focus note. Levels without a non-blank instruction are omitted; no level overrides another;
   * identical instruction text appears only once (outermost occurrence wins). A non-null {@code
   * propertyType} adds the notebook's {@code question_generation_instructions_by_property} entry
   * for that type right after the notebook's own instruction.
   */
  public List<String> questionGenerationInstructionBlocks(Note focus, String propertyType) {
    List<String> blocks = new ArrayList<>();
    Set<String> seenInstructionText = new HashSet<>();
    Notebook notebook = focus.getNotebook();
    if (notebook != null) {
      String notebookLabel = "Instruction from notebook \"" + notebook.getName() + "\"";
      addLabeledInstructionBlockIfDistinct(
          blocks,
          seenInstructionText,
          FrontmatterQuestionGenerationInstruction.fromNoteContent(notebook.getReadmeContent()),
          notebookLabel + ":");
      if (propertyType != null) {
        addLabeledInstructionBlockIfDistinct(
            blocks,
            seenInstructionText,
            FrontmatterQuestionGenerationInstruction.forPropertyType(
                notebook.getReadmeContent(), propertyType),
            notebookLabel + " for property \"" + propertyType + "\":");
      }
      for (Folder folder : focus.folderTrailFromRoot()) {
        addLabeledInstructionBlockIfDistinct(
            blocks,
            seenInstructionText,
            FrontmatterQuestionGenerationInstruction.fromNoteContent(folder.getReadmeContent()),
            "Instruction from folder \"" + folder.getName() + "\":");
      }
    }
    addLabeledInstructionBlockIfDistinct(
        blocks,
        seenInstructionText,
        FrontmatterQuestionGenerationInstruction.fromNoteContent(focus.getContent()),
        "Instruction from the focus note:");
    return blocks;
  }

  private void addLabeledInstructionBlockIfDistinct(
      List<String> blocks,
      Set<String> seenInstructionText,
      Optional<String> maybeInstruction,
      String label) {
    maybeInstruction
        .filter(instruction -> seenInstructionText.add(instruction))
        .ifPresent(instruction -> blocks.add(label + "\n" + instruction));
  }

  private String resolveScopedReadmeContentForNote(Note focus) {
    if (focus.getNotebook() == null) {
      return null;
    }
    return resolveScopedReadmeContent(focus.folderTrailFromRoot(), focus.getNotebook());
  }

  private String resolveScopedReadmeContent(List<Folder> outerToInner, Notebook notebook) {
    for (int i = outerToInner.size() - 1; i >= 0; i--) {
      String content = outerToInner.get(i).getReadmeContent();
      if (hasNonBlankTitlePatternInContent(content)) {
        return content;
      }
    }
    String nbContent = notebook.getReadmeContent();
    return hasNonBlankTitlePatternInContent(nbContent) ? nbContent : null;
  }

  private boolean hasNonBlankTitlePatternInContent(String content) {
    if (content == null || content.isBlank()) {
      return false;
    }
    return NoteContentMarkdown.splitLeadingFrontmatter(content)
        .map(NoteContentMarkdown.LeadingFrontmatter::frontmatter)
        .filter(this::frontmatterHasNonBlankTitlePattern)
        .isPresent();
  }

  private boolean frontmatterHasNonBlankTitlePattern(Frontmatter fm) {
    for (String key : TITLE_PATTERN_KEYS) {
      if (fm.getString(key).map(String::trim).filter(s -> !s.isEmpty()).isPresent()) {
        return true;
      }
    }
    return false;
  }

  /** Re-load notes with associations so JSON serialization does not hit Hibernate proxies. */
  private Note hydrateNote(Note note) {
    return noteRepository
        .hydrateNonDeletedNotesWithNotebookAndFolderByIds(List.of(note.getId()))
        .stream()
        .findFirst()
        .orElse(note);
  }

  private Map<Integer, Note> hydratedNotesById(List<Note> notes) {
    Map<Integer, Note> byId = new LinkedHashMap<>();
    if (notes.isEmpty()) {
      return byId;
    }
    List<Integer> ids = notes.stream().map(Note::getId).distinct().toList();
    for (Note n : noteRepository.hydrateNonDeletedNotesWithNotebookAndFolderByIds(ids)) {
      byId.putIfAbsent(n.getId(), n);
    }
    return byId;
  }
}
