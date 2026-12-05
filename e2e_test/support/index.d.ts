/* eslint-disable  @typescript-eslint/no-explicit-any */
/* eslint @typescript-eslint/no-unused-vars: 0 */
/// <reference types="cypress" />
// @ts-check
declare namespace Cypress {
  interface Chainable<Subject = any> {
    clearFocusedText(): Chainable<any>
  }

  interface Cypress {
    /** Internal runner state (for example `aliases`, `clock`); not part of the public API. */
    state(key: string): unknown
  }
}
