package com.odde.donut.services.focusContext;

import com.odde.donut.entities.Note;
import com.odde.donut.entities.User;
import com.odde.donut.entities.repositories.NoteRepository;
import com.odde.donut.services.ApproximateUtf8TokenBudget;
import com.odde.donut.services.AuthorizationService;
import com.odde.donut.services.NoteReferenceService;
import com.odde.donut.services.NoteService;
import com.odde.donut.services.PortablePathAuthoring;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class FocusContextRetrievalService {

  private final NoteReferenceService noteReferenceService;
  private final NoteRepository noteRepository;
  private final AuthorizationService authorizationService;
  private final NoteService noteService;
  private final FocusContextWikiUri wikiUri;
  private final PortablePathAuthoring portablePathAuthoring;
  private final FocusContextWikiBfsExpander wikiBfsExpander;
  private final FocusContextFolderPeerAppender folderPeerAppender;

  @Autowired
  public FocusContextRetrievalService(
      NoteReferenceService noteReferenceService,
      NoteRepository noteRepository,
      AuthorizationService authorizationService,
      NoteService noteService,
      FocusContextWikiUri wikiUri,
      PortablePathAuthoring portablePathAuthoring) {
    this.noteReferenceService = noteReferenceService;
    this.noteRepository = noteRepository;
    this.authorizationService = authorizationService;
    this.noteService = noteService;
    this.wikiUri = wikiUri;
    this.portablePathAuthoring = portablePathAuthoring;
    var relatedNoteMaterializer = new FocusContextRelatedNoteMaterializer(portablePathAuthoring);
    this.wikiBfsExpander =
        new FocusContextWikiBfsExpander(
            noteReferenceService, noteRepository, wikiUri, relatedNoteMaterializer);
    this.folderPeerAppender =
        new FocusContextFolderPeerAppender(noteRepository, noteService, relatedNoteMaterializer);
  }

  public FocusContextResult retrieve(Note focusNote, RetrievalConfig config) {
    return retrieve(focusNote, authorizationService.getCurrentUser(), config);
  }

  public FocusContextResult retrieve(Note focusNote, User viewer, RetrievalConfig config) {
    return retrieveFromHydratedFocus(hydrateFocus(focusNote), viewer, config);
  }

  public Note hydrateFocus(Note focusNote) {
    return Optional.ofNullable(focusNote.getId())
        .flatMap(id ->
            noteRepository.hydrateNonDeletedNotesWithNotebookAndFolderByIds(List.of(id)).stream()
                .findFirst())
        .orElse(focusNote);
  }

  public FocusContextResult retrieveFromHydratedFocus(
      Note hydrated, User viewer, RetrievalConfig config) {
    int combinedContentBudget = config.getFocusContextContentTokenBudget();
    int focusDetailTruncationCap =
        Math.min(
            FocusContextConstants.FOCUS_NOTE_CONTENT_MAX_TOKENS,
            Math.max(0, combinedContentBudget));
    String focusDetails =
        ApproximateUtf8TokenBudget.truncateByApproxTokens(
            hydrated.getContent(), focusDetailTruncationCap);
    boolean focusTruncated =
        focusDetails != null
            && hydrated.getContent() != null
            && focusDetails.length() < hydrated.getContent().length();

    Integer focusId = hydrated.getId();

    List<String> outgoingLinkUris =
        noteReferenceService.outgoingWikiLinkTargetNotesForViewer(hydrated, viewer).stream()
            .map(note -> wikiUri.of(note, viewer))
            .toList();
    Set<Integer> focusInboundExclude = new HashSet<>();
    if (focusId != null) {
      focusInboundExclude.add(focusId);
    }
    List<FocusContextInboundReference> inboundReferences =
        noteReferenceService
            .sampledInboundReferencesForFocusContext(
                hydrated,
                viewer,
                focusInboundExclude,
                FocusContextConstants.FOCUS_INBOUND_URI_CAP,
                config.getSampleSeed())
            .stream()
            .map(inbound ->
                FocusContextInboundReference.of(
                    wikiUri.of(inbound.referrer(), viewer),
                    inbound.propertyTypes(),
                    inbound.excerpt()))
            .toList();
    int focusContentTokens = ApproximateUtf8TokenBudget.estimateApproxTokens(focusDetails);
    int relatedTotalBudget = Math.max(0, combinedContentBudget - focusContentTokens);
    boolean includeFolderPeers =
        relatedTotalBudget >= FocusContextConstants.MIN_RELATED_TOKENS_FOR_FOLDER_PEER_CONTEXT;

    List<String> sampleSiblingUris =
        includeFolderPeers
            ? noteService
                .findStructuralPeerNotesSample(
                    hydrated,
                    focusId,
                    Set.of(),
                    FocusContextConstants.sampleCapAtGraphDepth(1),
                    config.getSampleSeed())
                .stream()
                .map(note -> wikiUri.of(note, viewer))
                .toList()
            : List.of();

    FocusContextFocusNote focusNoteModel =
        new FocusContextFocusNote(
            portablePathAuthoring.qualifiedPortablePath(hydrated, viewer),
            hydrated.getNotebook() != null ? hydrated.getNotebook().getName() : null,
            hydrated.getTitle(),
            FocusContextConstants.folderPathOf(hydrated),
            0,
            outgoingLinkUris,
            inboundReferences,
            List.copyOf(sampleSiblingUris),
            hydrated.getCreatedAt(),
            focusDetails,
            focusTruncated);

    FocusContextResult result = new FocusContextResult(focusNoteModel);

    if (config.getMaxDepth() < 1 || relatedTotalBudget <= 0) {
      return result;
    }

    int wikiBudgetTotal;
    int siblingBudgetTotal;
    if (includeFolderPeers) {
      wikiBudgetTotal =
          (int)
              Math.floor(
                  relatedTotalBudget * FocusContextConstants.RELATED_NOTES_WIKI_BUDGET_FRACTION);
      siblingBudgetTotal = relatedTotalBudget - wikiBudgetTotal;
    } else {
      wikiBudgetTotal = relatedTotalBudget;
      siblingBudgetTotal = 0;
    }

    var wikiExpansion =
        wikiBfsExpander.expand(
            result,
            hydrated,
            focusId,
            viewer,
            config.getMaxDepth(),
            wikiBudgetTotal,
            config.getSampleSeed());

    folderPeerAppender.append(
        result,
        viewer,
        focusId,
        wikiExpansion.siblingAnchors(),
        siblingBudgetTotal,
        wikiExpansion.wikiClaimedNoteIds(),
        config.getSampleSeed());

    return result;
  }
}
