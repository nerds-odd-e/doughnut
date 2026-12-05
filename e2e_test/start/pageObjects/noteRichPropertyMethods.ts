import { waitUntilAppIsNotBusy } from '../pageBase'
import {
  flushPendingContentSave,
  switchToRichContentIfNeeded,
} from './noteContentEditingMethods'
import { openRichNotePropertyPanel } from './notePropertyLocationMethods'
import {
  confirmPropertyMemoryTrackerChange,
  focusNoteBody,
  findNoteContentRegion,
  richNotePropertyKeyInput,
  richNotePropertyPanelToggleTestId,
  richNotePropertyPreset,
  richNotePropertyRow,
} from './notePageContentRegion'
import { assumeAssociateWikidataDialog } from './associateWikidataDialog'

export function addRichNoteProperty(key: string, value: string) {
  findNoteContentRegion().within(() => {
    cy.findByRole('button', { name: 'Add property' }).click()
    cy.get('[data-property-draft="true"]')
      .findByTestId('rich-note-property-row-key-input')
      .clear()
      .type(key, { parseSpecialCharSequences: false })
    cy.get('[data-property-draft="true"]')
      .findByTestId('rich-note-property-row-value-input')
      .clear()
      .type(value, { parseSpecialCharSequences: false })
    cy.findByTestId('rich-note-property-row-add').click()
  })
  focusNoteBody()
  flushPendingContentSave()
}

export const noteRichPropertyMethods = () => ({
  addRichNoteProperty(key: string, value: string) {
    addRichNoteProperty(key, value)
    return this
  },
  addRichNotePropertyFromPreset(key: string, value: string) {
    findNoteContentRegion().within(() => {
      cy.findByRole('button', { name: 'Add property' }).click()
      cy.get(richNotePropertyPreset(key)).click()
      cy.get('[data-property-draft="true"]')
        .findByTestId('rich-note-property-row-value-input')
        .clear()
        .type(value, { parseSpecialCharSequences: false })
      cy.findByTestId('rich-note-property-row-add').click()
    })
    focusNoteBody()
    flushPendingContentSave()
    return this
  },
  nameRichNotePropertyFromPreset(key: string) {
    richNotePropertyKeyInput('').focus()
    cy.get(richNotePropertyPreset(key)).click()
    flushPendingContentSave()
    return this
  },
  expectRichNotePropertyList(key: string, values: string[]) {
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(key))
        .should('have.length', 1)
        .find('[data-testid="rich-note-property-row-list-value"]')
        .should('have.attr', 'title', values.join('\n'))
    })
    return this
  },
  startAddingRichNoteProperty(key: string) {
    findNoteContentRegion().within(() => {
      cy.findByRole('button', { name: 'Add property' }).click()
      cy.get('[data-property-draft="true"]')
        .findByTestId('rich-note-property-row-key-input')
        .clear()
        .type(key)
    })
    return this
  },
  typeInRichNotePropertyKey(key: string, text: string) {
    richNotePropertyKeyInput(key).clear().type(text)
    return this
  },
  uploadRichNoteImagePropertyFromFixture(fixtureRelativePath: string) {
    findNoteContentRegion().within(() => {
      cy.findByRole('button', { name: 'Add property' }).click()
      cy.get('[data-property-draft="true"]')
        .findByTestId('rich-note-property-row-key-input')
        .clear()
        .type('image')
      cy.get(
        '[data-property-draft="true"] [data-testid="rich-note-image-property-file-input"]'
      ).selectFile(`e2e_test/fixtures/${fixtureRelativePath}`, { force: true })
    })
    cy.get(richNotePropertyRow('image'), { timeout: 20000 }).should('exist')
    flushPendingContentSave()
    return this
  },
  setRichNoteImagePropertyUrl(url: string) {
    this.addRichNoteProperty('image', url)
    cy.get(richNotePropertyRow('image'), { timeout: 20000 }).should('exist')
    return this
  },
  expectRichNotePropertyDisplayed(key: string, value: string) {
    findNoteContentRegion().within(() => {
      cy.contains('h4', 'Properties')
      cy.get(richNotePropertyRow(key)).within(() => {
        cy.get('[data-testid="rich-note-property-row-key-input"]').should(
          'have.value',
          key
        )
        const keyNorm = key.trim().toLowerCase()
        if (keyNorm === 'wikidata_id' || keyNorm === 'wikidataid') {
          cy.contains('.font-mono', value).should('exist')
        } else if (keyNorm === 'image') {
          cy.get('[data-testid="rich-note-property-row-value-input"]').should(
            'have.value',
            value.trim()
          )
        } else {
          cy.get('[data-testid="rich-note-property-row-value-input"]').should(
            ($el) => {
              expect($el.text().trim()).to.eq(value)
            }
          )
        }
      })
    })
    return this
  },
  expectRichNotePropertyAbsent(key: string) {
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(key)).should('not.exist')
    })
    return this
  },
  reifyRichNoteProperty(key: string) {
    openRichNotePropertyPanel(key)
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(key))
        .findByRole('button', { name: `Reify note property ${key}` })
        .click()
    })
    waitUntilAppIsNotBusy()
    return this
  },
  removeRichNoteProperty(key: string) {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(key)).within(() => {
        cy.findByTestId(richNotePropertyPanelToggleTestId).then(($toggle) => {
          if ($toggle.attr('aria-expanded') !== 'true') {
            cy.wrap($toggle).click({ force: true })
          }
        })
        cy.findByTestId('rich-note-property-row-remove').click({ force: true })
      })
    })
    confirmPropertyMemoryTrackerChange()
    flushPendingContentSave()
    return this
  },
  renameFocusedRichNotePropertyKey(oldKey: string, newKey: string) {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(oldKey), { timeout: 15000 }).within(() => {
        cy.get('[data-testid="rich-note-property-row-key-input"]')
          .focus()
          .clear({ force: true })
          .type(newKey, { force: true, parseSpecialCharSequences: false })
          .blur({ force: true })
      })
    })
    cy.get('.dirty').should('not.exist')
    waitUntilAppIsNotBusy()
    return this
  },
  editRichNoteProperty(oldKey: string, newKey: string, newValue: string) {
    // Edit value before key so a row queried by oldKey remains stable.
    findNoteContentRegion().within(() => {
      cy.contains('h4', 'Properties')
      cy.get(richNotePropertyRow(oldKey), { timeout: 15000 }).within(() => {
        cy.get('[data-testid="rich-note-property-row-value-input"]')
          .clear()
          .type(newValue)
          .blur()
      })
    })
    findNoteContentRegion().within(() => {
      cy.get(richNotePropertyRow(oldKey), { timeout: 15000 }).within(() => {
        cy.get('[data-testid="rich-note-property-row-key-input"]')
          .clear()
          .type(newKey)
          .blur()
      })
    })
    waitUntilAppIsNotBusy()
    focusNoteBody()
    flushPendingContentSave()
    return this
  },
  expectWikidataBrowseLinkOpensUrl(expectedUrl: string) {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      cy.get('[data-testid="rich-note-property-row"]')
        .filter((_, row) => {
          const key = row.getAttribute('data-property-key')?.toLowerCase()
          return key === 'wikidata_id' || key === 'wikidataid'
        })
        .find('[data-testid="rich-note-property-external-link"]')
        .should('be.visible')
        .scrollIntoView()
        .then(($btn) => {
          cy.window().then((win) => {
            const popupWindowStub = {
              location: { href: undefined as string | undefined },
              focus: cy.stub(),
            }
            cy.stub(win, 'open').as('open').returns(popupWindowStub)
            // Overflow can cover this control; force matches other property clicks.
            cy.wrap($btn).click({ force: true })
            cy.get('@open').should('have.been.called')
            cy.wrap(() => popupWindowStub.location.href)
              .should((cb) => {
                const actualUrl = cb()
                expect(
                  actualUrl,
                  `Expected Wikidata association to open ${expectedUrl}, but opened ${actualUrl}`
                ).to.equal(expectedUrl)
              })
              .then(() => {
                expect(popupWindowStub.focus).to.have.been.called
              })
          })
        })
    })
    return this
  },
  associateWikidataDialog() {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      cy.root().then(($region) => {
        const editBtn = $region.find(
          '[data-testid="rich-note-wikidata-property-edit"]'
        )
        if (editBtn.length > 0) {
          cy.wrap(editBtn.first()).click()
        } else {
          cy.findByRole('button', { name: 'Add property' }).click()
          cy.get('[data-property-draft="true"]')
            .findByTestId('rich-note-property-row-key-input')
            .clear()
            .type('wikidata_id')
          cy.get('[data-property-draft="true"]')
            .findByTestId('rich-note-wikidata-property-edit')
            .click()
        }
      })
    })
    return assumeAssociateWikidataDialog()
  },
})
