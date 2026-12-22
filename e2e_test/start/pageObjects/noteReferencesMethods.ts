const referencesHeading = () => cy.findByRole('heading', { name: 'References' })

const referencesSection = () => referencesHeading().parent()

const referenceLinks = (referringNoteTitle: string) =>
  referencesSection().findAllByRole('link', { name: referringNoteTitle })

const referenceCard = (referringNoteTitle: string) =>
  referenceLinks(referringNoteTitle).first().closest('[role="card"]')

const propertyTypesLabel = '[data-reference-property-types]'
const excerptLine = '[data-reference-excerpt]'

/** The References section of a note page: one card per referring note. */
export const noteReferencesMethods = () => ({
  expectReferencesSection() {
    referencesHeading().should('be.visible')
    return this
  },
  expectNoReferencesSection() {
    referencesHeading().should('not.exist')
    return this
  },
  expectReference(referringNoteTitle: string) {
    referencesSection().should('contain.text', referringNoteTitle)
    return this
  },
  expectReferenceLabel(referringNoteTitle: string, label: string) {
    referenceCard(referringNoteTitle)
      .find(propertyTypesLabel)
      .should('have.text', label)
    return this
  },
  expectReferenceWithoutLabel(referringNoteTitle: string) {
    referenceCard(referringNoteTitle)
      .find(propertyTypesLabel)
      .should('not.exist')
    return this
  },
  expectReferenceExcerpt(referringNoteTitle: string, excerpt: string) {
    referenceCard(referringNoteTitle)
      .find(excerptLine)
      .should('have.text', excerpt)
    return this
  },
  expectReferenceWithoutExcerpt(referringNoteTitle: string) {
    referenceCard(referringNoteTitle).find(excerptLine).should('not.exist')
    return this
  },
  openFromReferencesSection(referringNoteTitle: string) {
    referenceLinks(referringNoteTitle).first().click()
  },
})
