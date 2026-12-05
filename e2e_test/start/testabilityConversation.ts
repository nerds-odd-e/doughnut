/// <reference types="cypress" />
// @ts-check
import type { Conversation } from '@generated/donut-backend-api'
import { ConversationMessageController } from '@generated/donut-backend-api/sdk.gen'
import { unwrapData } from './unwrapApi'
import type { InjectedNoteIds } from './testabilityNote'

const conversationIdAlias = (noteTitle: string) =>
  `conversationId_${noteTitle.replace(/\s+/g, '_')}`

export const conversationTestabilityMethods = {
  startConversationAboutNote(
    this: InjectedNoteIds,
    noteTitle: string,
    message: string
  ) {
    return this.getInjectedNoteIdByTitle(noteTitle).then((noteId) =>
      cy
        .wrap(
          ConversationMessageController.startConversationAboutNote({
            path: { note: noteId },
            body: message,
          }),
          { log: false }
        )
        .then((response) => {
          cy.wrap(unwrapData<Conversation>(response).id).as(
            conversationIdAlias(noteTitle)
          )
        })
    )
  },

  replyToConversationAboutNote(noteTitle: string, messages: readonly string[]) {
    return cy
      .get<number>(`@${conversationIdAlias(noteTitle)}`)
      .then((conversationId) => {
        cy.wrap(messages).each((message: string) => {
          cy.wrap(
            ConversationMessageController.replyToConversation({
              path: { conversationId },
              body: message,
            }),
            { log: false }
          )
        })
      })
  },
}
