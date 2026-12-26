import { isEqual } from 'es-toolkit'
import { waitUntilAppIsNotBusy } from '../pageBase'
import { form } from '../forms'
import {
  clickUseThisNoteOnTargetNote,
  clickUseThisNoteOnTargetNoteInFolder,
  expectSearchResultHeading,
} from './noteTargetSearchResult'

const relationshipTargetListMaxAttempts = 5
const relationshipTargetListRetryMs = 400

/** Literal search lists note, folder, and notebook hits; relationship targets are notes only. */
export const relationshipTargetNoteTitleSelector =
  '.search-result .search-result-item-title a:not(.notebook-hit-title)'

function expectExactRelationshipTargetsWithRetry(targets: string[]) {
  const tryMatch = (attempt: number) => {
    cy.get(relationshipTargetNoteTitleSelector).then((elms) => {
      const actual = Array.from(elms, (e) => e.textContent?.trim() ?? '')
      if (isEqual(actual, targets)) {
        return
      }
      if (attempt >= relationshipTargetListMaxAttempts - 1) {
        throw new Error(
          `Expected search targets ${JSON.stringify(targets)}, but found ${JSON.stringify(actual)}`
        )
      }
      cy.wait(relationshipTargetListRetryMs)
      tryMatch(attempt + 1)
    })
  }
  tryMatch(0)
}

function ensureAllNotebooksScopeOn() {
  cy.findByRole('button', { name: 'All notebooks' }).then(($btn) => {
    if ($btn.is(':disabled')) {
      return
    }
    if (!$btn.hasClass('text-primary')) {
      cy.wrap($btn).click()
    }
  })
}

/**
 * Vue starts the search debounce asynchronously after the input event. The
 * mocked clock only fires timers that exist when it ticks, so let the app
 * render a frame first. `requestAnimationFrame` is not mocked.
 */
function waitUntilSearchDebounceStarted() {
  cy.window().then(
    (win) =>
      new Cypress.Promise<void>((resolve) => {
        win.requestAnimationFrame(() => resolve())
      })
  )
}

function searchNote(searchKey: string, allNotebooks: boolean) {
  if (allNotebooks) {
    ensureAllNotebooksScopeOn()
  }
  cy.findByPlaceholderText('Search')
    .clear()
    .invoke('val', searchKey)
    .trigger('input')
  waitUntilSearchDebounceStarted()
  cy.tick(1000)
  expectSearchResultHeading()
}

function confirmChosenNoteAction(buttonName: string) {
  cy.findByRole('button', { name: buttonName }).click()
  waitUntilAppIsNotBusy()
}

export const assumeNoteTargetSearchDialog = () => {
  return {
    expectClosed() {
      cy.get('dialog[open]').should('not.exist')
      return this
    },
    openResult(title: string) {
      cy.contains('.search-result-item-title a', title).click()
      waitUntilAppIsNotBusy()
      return this
    },
    findTarget(target: string) {
      searchNote(target, true)
      return this
    },
    findTargetWithinNotebook(target: string) {
      searchNote(target, false)
      return this
    },
    expectNoRelationshipTargetNotes() {
      expectSearchResultHeading()
      cy.get(relationshipTargetNoteTitleSelector).should('have.length', 0)
      return this
    },
    expectExactRelationshipTargets: (targets: string[]) => {
      expectSearchResultHeading()
      if (targets.length === 0) {
        cy.findByText('No matching notes found.').should('be.visible')
        return
      }
      expectExactRelationshipTargetsWithRetry(targets)
    },
    expectExactDropdownTargets: (targets: string[]) => {
      expectSearchResultHeading()
      if (targets.length === 0) {
        cy.findByText('No matching notes found.').should('be.visible')
        return
      }
      cy.get('.dropdown-list a:not(.notebook-hit-title)').should(($elms) => {
        const actual = Array.from($elms, (e) => e.textContent?.trim() ?? '')
        expect(
          actual,
          `Expected duplicate suggestions ${JSON.stringify(targets)}, but found ${JSON.stringify(actual)}`
        ).to.deep.equal(targets)
      })
    },
    moveUnder(folderTitle: string, notebookName: string) {
      cy.get('[role=listitem]')
        .filter((_, el) => {
          const t = el.querySelector('.folder-hit-title')
          if (!t?.textContent?.includes(folderTitle)) return false
          return el.textContent?.includes(notebookName) ?? false
        })
        .should('have.length', 1)
        .findByRole('button', { name: 'Move Under' })
        .click()
      cy.findByRole('button', { name: 'OK' }).click()
      waitUntilAppIsNotBusy()
    },
    moveToNotebookRoot(notebookName: string) {
      cy.get('[role=listitem]')
        .filter((_, el) => {
          const t = el.querySelector('.notebook-hit-title')
          return t?.textContent?.trim() === notebookName
        })
        .should('have.length', 1)
        .findByRole('button', { name: 'Move to notebook root' })
        .click()
      cy.findByRole('button', { name: 'OK' }).click()
      waitUntilAppIsNotBusy()
    },
    createRelationshipToTargetAs(toNoteTopic: string, relationType: string) {
      clickUseThisNoteOnTargetNote(toNoteTopic)
      cy.findByRole('button', { name: 'Add a new relationship note' }).click()
      form.getField('Relation Type').clickOption(relationType)
      waitUntilAppIsNotBusy()
    },
    insertWikiLinkToTarget(toNoteTopic: string) {
      clickUseThisNoteOnTargetNote(toNoteTopic)
      confirmChosenNoteAction('Insert as a wiki link')
    },
    insertWikiLinkAsProperty(toNoteTopic: string) {
      clickUseThisNoteOnTargetNote(toNoteTopic)
      confirmChosenNoteAction('Add wiki link as a new property')
    },
    insertWikiLinkToTargetInFolder(toNoteTopic: string, folderName: string) {
      clickUseThisNoteOnTargetNoteInFolder(toNoteTopic, folderName)
      confirmChosenNoteAction('Insert as a wiki link')
    },
    pointWikiLinkAtTargetInFolder(
      toNoteTopic: string,
      folderName: string,
      displayText: string
    ) {
      clickUseThisNoteOnTargetNoteInFolder(toNoteTopic, folderName)
      confirmChosenNoteAction(`Point wiki link "${displayText}" at this note`)
    },
    expectNoteInRecentlyUpdatedSection(noteTitle: string) {
      cy.findByText('Recently updated notes', {
        selector: '.result-section-info',
      }).should('be.visible')
      // Note can be in the dropdown list or the scrollable list panel
      cy.contains('.result-section', noteTitle).should('be.visible')
      return this
    },
    expectRecentlyUpdatedSectionNotVisible() {
      cy.findByText('Recently updated notes', {
        selector: '.result-section-info',
      }).should('not.exist')
      return this
    },

    selectSearchListModeMatches() {
      cy.findByTestId('search-list-mode-matches').click()
      return this
    },

    selectSearchListModeRecent() {
      cy.findByTestId('search-list-mode-recent').click()
      return this
    },

    expectSearchFieldContains(value: string) {
      cy.findByPlaceholderText('Search').should('have.value', value)
      return this
    },
  }
}
