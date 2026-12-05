import { namedLocationHref } from '@/routes/namedLocationHref'
import { switchToRichContentIfNeeded } from './noteContentEditingMethods'
import {
  notePropertyLocation,
  notePropertyItemLocation,
  noteShowLocation,
} from '@/routes/noteShowLocation'
import router from '../router'
import { waitUntilAppIsNotBusy } from '../pageBase'
import testability from '../testability'
import {
  expectRichNotePropertyRowFocused,
  findNoteContentRegion,
  richNotePropertyPanel,
  richNotePropertyPanelToggle,
  richNotePropertyRow,
} from './notePageContentRegion'

type NamedLocation = Parameters<typeof namedLocationHref>[0]

function expectCompiledLocation(
  location: NamedLocation,
  query?: Record<string, string>
) {
  const expected = namedLocationHref({ ...location, query })
  cy.location().should((loc) => {
    const actual = `${loc.pathname}${loc.search}`
    expect(
      actual,
      `Expected location ${JSON.stringify(expected)}, but found ${JSON.stringify(actual)}`
    ).to.equal(expected)
  })
}

function expectAtCompiledNoteLocation(
  noteTopology: string,
  locationForNoteId: (noteId: number) => NamedLocation,
  query?: Record<string, string>
) {
  testability()
    .getInjectedNoteIdByTitle(noteTopology)
    .then((noteId: number) => {
      expectCompiledLocation(locationForNoteId(noteId), query)
    })
}

export function openRichNotePropertyPanel(key: string) {
  switchToRichContentIfNeeded()
  findNoteContentRegion().within(() => {
    cy.get(richNotePropertyRow(key)).find(richNotePropertyPanelToggle).click()
  })
}

export const notePropertyLocationMethods = () => ({
  visitRichNotePropertyItem(
    noteTopology: string,
    key: string,
    value: string,
    occurrence: number
  ) {
    testability()
      .getInjectedNoteIdByTitle(noteTopology)
      .then((noteId: number) => {
        const location = notePropertyItemLocation(noteId, key, {
          value,
          occurrence,
        })
        router().visitNamed(
          String(location.name),
          location.params as Record<string, string>
        )
      })
    waitUntilAppIsNotBusy()
    return this
  },
  reloadRichNotePropertyItem() {
    cy.reload()
    waitUntilAppIsNotBusy()
    return this
  },
  expectFocusedRichNotePropertyItem(
    key: string,
    value: string,
    occurrence: number
  ) {
    findNoteContentRegion()
      .find(richNotePropertyRow(key))
      .within(() => {
        cy.get('[data-test="assimilation-mode-row-UNDERSTANDING"]')
          .filter((_, row) => row.getAttribute('data-property-value') === value)
          .eq(occurrence - 1)
          .should('have.attr', 'data-property-value-focused', 'true')
          .and('be.visible')
      })
    return this
  },
  openRichNotePropertyPanel(key: string) {
    openRichNotePropertyPanel(key)
    return this
  },
  closeRichNotePropertyPanel() {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      cy.get(`${richNotePropertyPanelToggle}[aria-expanded="true"]`).click({
        force: true,
      })
    })
    return this
  },
  expectAtNoteProperty(
    noteTopology: string,
    propertyKey: string,
    query?: Record<string, string>
  ) {
    expectAtCompiledNoteLocation(
      noteTopology,
      (noteId) => notePropertyLocation(noteId, propertyKey),
      query
    )
    return this
  },
  expectAtNoteShow(noteTopology: string, query?: Record<string, string>) {
    expectAtCompiledNoteLocation(
      noteTopology,
      (noteId) => noteShowLocation(noteId),
      query
    )
    return this
  },
  expectFocusedRichNotePropertyPanel(key: string) {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      expectRichNotePropertyRowFocused(key)
      cy.get(richNotePropertyRow(key)).within(() => {
        cy.get(richNotePropertyPanel).should('be.visible')
        cy.get(richNotePropertyPanelToggle).should(
          'have.attr',
          'aria-expanded',
          'true'
        )
      })
    })
    return this
  },
  expectFocusedRichNotePropertyValue(key: string, value: string) {
    switchToRichContentIfNeeded()
    findNoteContentRegion().within(() => {
      expectRichNotePropertyRowFocused(key).and(($row) => {
        const actual = $row.text()
        expect(
          actual,
          `Expected focused property "${key}" to show ${JSON.stringify(value)}, but found ${JSON.stringify(actual.trim())}`
        ).to.include(value)
      })
    })
    return this
  },
  expectRichNotePropertyNotFound(key: string) {
    switchToRichContentIfNeeded()
    const expected = `Property "${key}" not found`
    findNoteContentRegion().within(() => {
      cy.get('[data-testid="rich-note-property-not-found"]').should(($el) => {
        const actual = $el.text().trim()
        expect(
          actual,
          `Expected property-not-found state ${JSON.stringify(expected)}, but found ${JSON.stringify(actual)}`
        ).to.equal(expected)
      })
      cy.get('[data-property-focused="true"]').should('not.exist')
    })
    return this
  },
})
