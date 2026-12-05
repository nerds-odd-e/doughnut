/**
 * EPUB book-reading scenarios: thin glue to `bookReadingPage`.
 */
import { Then, When } from '@badeball/cypress-cucumber-preprocessor'
import bookReadingPage from '../start/pageObjects/bookReadingPage'

Then(
  'I should see the EPUB reading view with book name {string}',
  (name: string) => {
    return bookReadingPage().expectEpubReadingViewShowsBookName(name)
  }
)

Then('I should see the text {string} in the EPUB reader', (text: string) => {
  return bookReadingPage().expectEpubContentTextVisible(text)
})

Then(
  'the book layout block {string} should have epub start href containing {string}',
  (title: string, substring: string) => {
    return bookReadingPage().expectBookLayoutBlockEpubStartHrefContains(
      title,
      substring
    )
  }
)

When('I leave the EPUB reading view and return to it', () => {
  return bookReadingPage().leaveEpubReadingViewAndReturn()
})

When(
  'I leave the EPUB reading view and return to it after its saved exact place stops resolving',
  () => {
    return bookReadingPage().leaveEpubReadingViewAndReturnAfterItsExactPlaceStopsResolving()
  }
)

Then('the EPUB Reading Control Panel should be content-anchored', () => {
  return bookReadingPage().expectEpubReadingControlPanelContentAnchored()
})

Then('the EPUB text should use the screen width', () => {
  return bookReadingPage().expectEpubTextUsesScreenWidth()
})

When(
  'I scroll the EPUB reader until the heading {string} passes the top',
  (headingText: string) => {
    return bookReadingPage().scrollEpubReaderUntilHeadingPassesTop(headingText)
  }
)

Then(
  'the heading {string} should be at the top of the EPUB reader',
  (headingText: string) => {
    return bookReadingPage().expectEpubHeadingAtTopOfReader(headingText)
  }
)

When(
  'I scroll the EPUB reader until the paragraph {string} is at the top',
  (paragraphText: string) => {
    return bookReadingPage().scrollEpubReaderUntilParagraphIsAtTop(
      paragraphText
    )
  }
)

Then(
  'the paragraph {string} should be at the top of the EPUB reader',
  (paragraphText: string) => {
    return bookReadingPage().expectEpubParagraphAtTopOfReader(paragraphText)
  }
)

When('I follow the link {string} in the EPUB reader', (linkText: string) => {
  return bookReadingPage().followEpubLinkInReader(linkText)
})
