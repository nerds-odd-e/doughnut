import { waitUntilAppIsNotBusy } from '../pageBase'
import {
  assumeAssimilationPage,
  assimilationModesSelector,
} from './assimilationPage'
import { assumeConversationAboutNotePage } from './conversationAboutNotePage'
import { noteMoreOptions } from './noteMoreOptionsForm'
import { addRichNoteProperty } from './noteRichPropertyMethods'
import { toolbarButton } from './toolbarButton'

export const noteActionsMethods = () => ({
  trashNote() {
    noteMoreOptions().trashNote()
  },
  permanentlyDeleteNote() {
    noteMoreOptions().permanentlyDeleteNote()
  },
  deleteRelationshipNote() {
    noteMoreOptions().deleteRelationshipNote()
  },
  trashNoteAndLeaveReferencesAsDeadWikiLinks() {
    noteMoreOptions().trashNoteAndLeaveReferencesAsDeadWikiLinks()
  },
  trashNoteAndRemoveFromReferenceProperties() {
    noteMoreOptions().trashNoteAndRemoveFromReferenceProperties()
  },
  deleteNoteAndReduceToSourceProperty() {
    noteMoreOptions().deleteNoteAndReduceToSourceProperty()
  },
  startAConversationAboutNote() {
    toolbarButton('Start a conversation about this note').click()
    waitUntilAppIsNotBusy()
    return assumeConversationAboutNotePage()
  },

  closeConversation() {
    assumeConversationAboutNotePage().closeConversation()
    return this
  },

  sendMessageToAI(message: string) {
    this.startAConversationAboutNote().replyToConversationAndInviteAiToReply(
      message
    )
  },

  openAssimilationPanel() {
    noteMoreOptions().openAssimilationPanel()
    waitUntilAppIsNotBusy()
    return assumeAssimilationPage()
  },
  setLevel(level: number) {
    addRichNoteProperty('note_level', `${level}`)
    return this
  },
  expectWithoutAssimilationPanel() {
    cy.url({ timeout: 15000 }).should('match', /\/d\/n\/\d+|\/n\/\d+|\/n\d+/)
    cy.get(assimilationModesSelector).should('not.exist')
    return this
  },
})
