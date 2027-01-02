package com.odde.donut.controllers;

import com.odde.donut.controllers.dto.CircleForUserView;
import com.odde.donut.controllers.dto.CircleJoiningByInvitation;
import com.odde.donut.controllers.dto.CreateCircleRequest;
import com.odde.donut.controllers.dto.NotebookCreationRequest;
import com.odde.donut.controllers.dto.NotebookRealm;
import com.odde.donut.controllers.dto.NotebooksViewedByUser;
import com.odde.donut.entities.Circle;
import com.odde.donut.entities.Notebook;
import com.odde.donut.entities.NotebookGroup;
import com.odde.donut.entities.User;
import com.odde.donut.entities.repositories.NotebookGroupRepository;
import com.odde.donut.entities.repositories.NotebookRepository;
import com.odde.donut.exceptions.UnexpectedNoAccessRightException;
import com.odde.donut.services.AuthorizationService;
import com.odde.donut.services.CircleService;
import com.odde.donut.services.NotebookCatalogService;
import com.odde.donut.services.NotebookGroupService;
import com.odde.donut.services.NotebookService;
import com.odde.donut.testability.TestabilitySettings;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/circles")
class CircleController {
  private final CircleService circleService;
  private final NotebookService notebookService;

  private final TestabilitySettings testabilitySettings;

  private final AuthorizationService authorizationService;
  private final NotebookGroupRepository notebookGroupRepository;
  private final NotebookRepository notebookRepository;
  private final NotebookCatalogService notebookCatalogService;
  private final NotebookGroupService notebookGroupService;

  public CircleController(
      CircleService circleService,
      NotebookService notebookService,
      TestabilitySettings testabilitySettings,
      AuthorizationService authorizationService,
      NotebookGroupRepository notebookGroupRepository,
      NotebookRepository notebookRepository,
      NotebookCatalogService notebookCatalogService,
      NotebookGroupService notebookGroupService) {
    this.circleService = circleService;
    this.notebookService = notebookService;
    this.testabilitySettings = testabilitySettings;
    this.authorizationService = authorizationService;
    this.notebookGroupRepository = notebookGroupRepository;
    this.notebookRepository = notebookRepository;
    this.notebookCatalogService = notebookCatalogService;
    this.notebookGroupService = notebookGroupService;
  }

  @GetMapping("/{circle}")
  public CircleForUserView showCircle(
      @PathVariable("circle") @Schema(type = "integer") Circle circle)
      throws UnexpectedNoAccessRightException {
    authorizationService.assertAuthorization(circle);
    User viewer = authorizationService.getCurrentUser();
    var ownership = circle.getOwnership();
    List<NotebookGroup> groups = notebookGroupRepository.findByOwnership_Id(ownership.getId());
    List<Notebook> notebooks =
        notebookRepository.findByOwnership_IdAndDeletedAtIsNull(ownership.getId());
    NotebooksViewedByUser notebooksView =
        notebookCatalogService.buildView(viewer, notebooks, groups, List.of());
    return circle.jsonCircleForUserView(notebooksView);
  }

  @GetMapping("")
  public List<Circle> index() {
    authorizationService.assertLoggedIn();
    return authorizationService.getCurrentUser().getCircles();
  }

  @PostMapping("")
  @Transactional
  public Circle createCircle(@Valid @RequestBody CreateCircleRequest request) {
    Circle circle = new Circle();
    circle.setName(request.name());
    circleService.joinAndSave(circle, authorizationService.getCurrentUser());
    return circle;
  }

  @PostMapping("/join")
  @Transactional
  public Circle joinCircle(@Valid @RequestBody CircleJoiningByInvitation circleJoiningByInvitation)
      throws BindException {
    Circle circle =
        circleService.findCircleByInvitationCode(circleJoiningByInvitation.getInvitationCode());
    if (circle == null) {
      BindingResult bindingResult =
          new BeanPropertyBindingResult(circleJoiningByInvitation, "circle");
      bindingResult.rejectValue("invitationCode", "error.error", "Does not match any circle");

      throw new BindException(bindingResult);
    }
    User user = authorizationService.getCurrentUser();
    if (user.inCircle(circle)) {
      BindingResult bindingResult =
          new BeanPropertyBindingResult(circleJoiningByInvitation, "circle");
      bindingResult.rejectValue("invitationCode", "error.error", "You are already in this circle");
      throw new BindException(bindingResult);
    }
    circleService.joinAndSave(circle, user);
    return circle;
  }

  @PostMapping({"/{circle}/notebooks"})
  @Transactional
  public NotebookRealm createNotebookInCircle(
      @PathVariable @Schema(type = "integer") Circle circle,
      @Valid @RequestBody NotebookCreationRequest noteCreation)
      throws UnexpectedNoAccessRightException {
    authorizationService.assertLoggedIn();
    authorizationService.assertAuthorization(circle);
    User user = authorizationService.getCurrentUser();
    Notebook notebook =
        notebookService.createNotebookForOwnership(
            circle.getOwnership(),
            user,
            testabilitySettings.getCurrentUTCTimestamp(),
            noteCreation.getNewTitle(),
            noteCreation.getDescription());
    notebookGroupService.assignNotebookToGroupById(
        user, notebook, noteCreation.getNotebookGroupId());
    return notebookCatalogService.notebookRealmFor(notebook, user);
  }
}
