import { clickPopupConfirmOk } from '../../support/daisyModalHelpers'
import { waitUntilAppIsNotBusy } from '../pageBase'
import { switchToRichContentIfNeeded } from './noteContentEditingMethods'
import {
  findNoteContentRegion,
  richNotePropertyPanelToggleTestId,
  richNotePropertyRow,
} from './notePageContentRegion'

const openPropertyPanelIfClosed = () => {
  cy.findByTestId(richNotePropertyPanelToggleTestId).then(($toggle) => {
    if ($toggle.attr('aria-expanded') !== 'true') {
      cy.wrap($toggle).click()
    }
  })
}

// The property row markup (and its status link) only exists in rich content
// view, so callers that reach a property panel through this helper no
// longer need to remember `switchToRichContent()` themselves — including
// `clickPropertyTrackerStatusLink`, whose test-only callers scrape the
// panel from wherever the previous step left the note (e.g. the markdown
// editor).
const withPropertyPanel = (key: string, fn: () => void) => {
  switchToRichContentIfNeeded()
  findNoteContentRegion().within(() => {
    cy.get(richNotePropertyRow(key)).within(() => {
      openPropertyPanelIfClosed()
      fn()
    })
  })
}

export const clickPropertyPanelAction = (key: string, testId: string) => {
  withPropertyPanel(key, () => {
    cy.get(`[data-test="${testId}"]`).click()
  })
}

const propertyValueRow = (value: string) =>
  cy.get(`[data-property-value="${value}"]`)

export const noteRichPropertyAssimilationMethods = () => ({
  requestFinalRichNotePropertyItemRemoval(key: string) {
    withPropertyPanel(key, () => {
      cy.findByRole('button', { name: `Remove ${key} item 1` }).click()
    })
    cy.get('dialog')
      .filter(':visible')
      .contains(`Property "${key}" has a memory tracker.`)
      .should('be.visible')
    return this
  },
  expectExpandedRichNotePropertyValues(key: string, values: string[]) {
    withPropertyPanel(key, () => {
      cy.get('[data-test="assimilation-mode-row-UNDERSTANDING"]').should(
        ($rows) => {
          expect(
            [...$rows].map((row) => row.getAttribute('data-property-value'))
          ).to.deep.equal(values)
        }
      )
    })
    return this
  },
  requestRichNotePropertyItemRemoval(key: string, occurrence: number) {
    withPropertyPanel(key, () => {
      cy.findByRole('button', {
        name: `Remove ${key} item ${occurrence}`,
      }).click()
    })
    cy.get('dialog')
      .filter(':visible')
      .contains('learning history')
      .should('be.visible')
    return this
  },
  cancelRichNotePropertyItemRemoval() {
    cy.get('dialog').filter(':visible').contains('button', 'Cancel').click()
    waitUntilAppIsNotBusy()
    return this
  },
  confirmRichNotePropertyItemRemoval() {
    clickPopupConfirmOk()
    waitUntilAppIsNotBusy()
    return this
  },
  assimilateRichNotePropertyValue(key: string, value: string) {
    withPropertyPanel(key, () => {
      cy.findByRole('button', { name: `Assimilate ${value}` }).click()
    })
    waitUntilAppIsNotBusy()
    return this
  },
  expectRichNotePropertyValueTracked(key: string, value: string) {
    withPropertyPanel(key, () => {
      propertyValueRow(value)
        .find('[data-test="assimilation-status-UNDERSTANDING"]')
        .should('be.visible')
    })
    return this
  },
  expectRichNotePropertyValueOfferedToAssimilate(key: string, value: string) {
    withPropertyPanel(key, () => {
      propertyValueRow(value)
        .find('[data-test="assimilate-UNDERSTANDING"]')
        .should('be.visible')
        .and('not.be.disabled')
    })
    return this
  },
  expectRichNotePropertyAssimilateEnabled(key: string) {
    switchToRichContentIfNeeded()
    withPropertyPanel(key, () => {
      cy.get('[data-test="assimilate-UNDERSTANDING"]').should('not.be.disabled')
    })
    return this
  },
})
