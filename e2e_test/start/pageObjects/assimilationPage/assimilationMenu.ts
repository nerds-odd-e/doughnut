import { UserController } from '@generated/donut-backend-api/sdk.gen'
import type { MenuDataDto } from '@generated/donut-backend-api'
import { waitUntilAppIsNotBusy, withinDonutMenuItem } from '../../pageBase'
import { unwrapData } from '../../unwrapApi'
import {
  assimilationDueFromTriple,
  assimilationToastMessages,
  expectSuccessToast,
} from './shared'

export const assimilation = () => {
  const getAssimilateInDonutMenu = (
    fn: ($el: Cypress.Chainable<JQuery<HTMLElement>>) => void
  ) => withinDonutMenuItem('Assimilate', fn)

  const clickAssimilateInDonutMenu = () => {
    getAssimilateInDonutMenu(($el) => {
      $el.click()
    })
  }

  return {
    expectAssimilationNavBadge(dueOverTotal: string) {
      const [due, total] = dueOverTotal.split('/')
      getAssimilateInDonutMenu(($el) => {
        $el
          .findByText(due!, { selector: '.due-count' })
          .should(
            'have.attr',
            'title',
            `${due} due today, ${total} total unassimilated`
          )
      })
      return this
    },
    expectAssimilationDueFromTriple(toAssimilateAndTotal: string) {
      const expectedDue = assimilationDueFromTriple(toAssimilateAndTotal)
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
      cy.then(() => UserController.getMenuData({ query: { timezone } })).then(
        (response) => {
          expect(
            unwrapData<MenuDataDto>(response).assimilationCount?.dueCount ?? 0,
            `assimilation due for ${toAssimilateAndTotal}`
          ).to.eq(expectedDue)
        }
      )
      return this
    },
    startAssimilationFromMenu() {
      clickAssimilateInDonutMenu()
      waitUntilAppIsNotBusy()
      return this
    },
    startAssimilationFromMenuWhileNextNoteLoadsSlowly() {
      cy.intercept(
        { method: 'GET', url: '/api/assimilation/next*', times: 1 },
        (req) => {
          req.continue((res) => {
            res.setDelay(300)
          })
        }
      ).as('nextAssimilation')

      clickAssimilateInDonutMenu()
      cy.get('.loading-modal-mask', { timeout: 10000 }).should('be.visible')
      cy.contains('p.loading-message', 'Loading next note...').should(
        'be.visible'
      )
      cy.wait('@nextAssimilation')
      waitUntilAppIsNotBusy()
      return this
    },
    expectDailyAssimilationGoalToast() {
      expectSuccessToast(assimilationToastMessages.dailyGoalMet)
      return this
    },
    expectNoMoreNotesToAssimilateToast() {
      expectSuccessToast(assimilationToastMessages.noMoreNotes)
      return this
    },
    expectAssimilationMenuProgress() {
      getAssimilateInDonutMenu(($el) => {
        $el
          .find('[data-testid="assimilation-menu-progress"]')
          .should('be.visible')
      })
      return this
    },
  }
}
