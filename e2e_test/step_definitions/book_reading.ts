/**
 * Book-reading attach / open / browse: thin glue to `bookReadingPage`.
 */
import {
  type DataTable,
  Given,
  Then,
  When,
} from '@badeball/cypress-cucumber-preprocessor'
import bookReadingPage from '../start/pageObjects/bookReadingPage'
import { cli } from '../start/pageObjects/cli'
import notebookPage from '../start/pageObjects/notebookPage'
import start from '../start'
import testability from '../start/testability'
import { parseBookLayoutTable, pdfFixtureStem } from './book_reading_helpers'

const mineruOutputFixture = (stem: string) =>
  cy
    .fixture(`book_reading/mineru_output_for_${stem}.json`)
    .then((contentList: unknown) => contentList as unknown[])

Given(
  'I set the book reading viewport to {int} by {int}',
  (width: number, height: number) => {
    return bookReadingPage().setBookReadingViewport(width, height)
  }
)

When(
  'I attach book {string} to the notebook {string} via the CLI',
  (fixtureFilename: string, notebookName: string) => {
    const stem = pdfFixtureStem(fixtureFilename)
    return cli
      .useNotebook(notebookName)
      .then((ctx) => ctx.attachPdfBook(fixtureFilename))
      .then((ctx) => {
        ctx.pastCliAssistantMessages().expectContains(`Attached "${stem}"`)
      })
  }
)

When(
  'I attach a fake blank pdf book with book layout of {string} to the notebook {string}',
  (fixtureStem: string, notebookName: string) => {
    return mineruOutputFixture(fixtureStem).then((contentList) =>
      testability().attachBlankPdfBookToNotebook(
        notebookName,
        fixtureStem,
        contentList
      )
    )
  }
)

When(
  'I attach the pdf book {string} with its MinerU output to the notebook {string}',
  (fixtureFilename: string, notebookName: string) => {
    const stem = pdfFixtureStem(fixtureFilename)
    return mineruOutputFixture(stem).then((contentList) =>
      testability().attachBookToNotebook(
        notebookName,
        stem,
        contentList,
        fixtureFilename
      )
    )
  }
)

When(
  'I open the book attached to notebook {string}',
  (notebookName: string) => {
    return start.jumpToBookReadingPage(notebookName)
  }
)

When('I open the notebook settings for {string}', (notebookName: string) => {
  start.navigateToNotebookPage(notebookName)
})

When('I attach the EPUB file {string}', (relativePath: string) => {
  return notebookPage().attachEpubFixture(relativePath)
})

When('I attempt to attach the EPUB file {string}', (relativePath: string) => {
  return notebookPage().attemptAttachEpubFixture(relativePath)
})

When(
  'I open the reading view for the attached book {string}',
  (bookTitle: string) => {
    return notebookPage().readBook(bookTitle)
  }
)

Then(
  'I should see an EPUB attach error containing {string}',
  (messageSubstring: string) => {
    return notebookPage().expectEpubAttachErrorContaining(messageSubstring)
  }
)

Then('I should see the book layout in the browser:', (data: DataTable) => {
  const expected = parseBookLayoutTable(data)
  return bookReadingPage().expectBookLayoutRows(expected)
})

Then(
  'I should see the beginning of the PDF book {string}',
  (_fixtureFilename: string) => {
    return bookReadingPage().expectPdfBeginningVisible()
  }
)

When('I scroll the PDF book reader to bring page 2 into primary view', () => {
  return bookReadingPage().scrollPdfBookReaderToBringPage2IntoPrimaryView()
})

When(
  'I scroll the PDF book reader to {int} of 1000 down page {int}',
  (normalizedY: number, pageNumber: number) => {
    return bookReadingPage().scrollPdfBookReaderToPosition(
      pageNumber,
      normalizedY
    )
  }
)

When(
  'I scroll the PDF book reader down within the same page to move viewport past the next book block bbox',
  () => {
    return bookReadingPage().scrollPdfBookReaderDownWithinSamePageForNextBbox()
  }
)

When('I choose the book block {string}', (title: string) => {
  return bookReadingPage().chooseBookBlockByTitle(title)
})

Then(
  'the book reader PDF viewport should be on page {int}',
  (pageNumber: number) => {
    return bookReadingPage().expectCurrentPage(pageNumber)
  }
)

Then(
  'the top of the PDF book reader should be at {int} of 1000 down page {int}',
  (normalizedY: number, pageNumber: number) => {
    return bookReadingPage().expectPdfPositionAtTopOfReader(
      pageNumber,
      normalizedY
    )
  }
)

Then(
  'the book block {string} should be the current selection in the book reader',
  (title: string) => {
    return bookReadingPage().expectBookBlockIsCurrentSelectionByTitle(title)
  }
)

Then('the book layout should not offer AI reorganization', () => {
  return bookReadingPage().expectNoAiReorganizationOfBookLayout()
})

Then(
  'the current block in the book layout should not be the selected block',
  () => {
    return bookReadingPage().expectBookLayoutCurrentBlockDiffersFromSelection()
  }
)

Then(
  'the book block {string} should be the current block in the book reader',
  (title: string) => {
    return bookReadingPage().expectBookBlockIsCurrentBlockByTitle(title)
  }
)

Then(
  'the book block {string} should be the current block and visible in the book layout aside',
  (title: string) => {
    return bookReadingPage().expectCurrentBlockVisibleInBookLayoutAside(title)
  }
)

Then(
  'I should see that book block {string} is selected in the book layout',
  (title: string) => {
    return bookReadingPage().expectBookBlockIsCurrentSelectionByTitle(title)
  }
)

Then('the PDF pages should use the screen width', () => {
  return bookReadingPage().expectPdfPagesUseScreenWidth()
})
