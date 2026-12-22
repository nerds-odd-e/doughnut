Feature: Property wiki links
  As a learner, I want a wiki link to a property so I can open that property
  panel from note content or a property value.

  Background:
    Given I am logged in as an existing user

  Scenario Outline: A saved mixed property list opens each referenced note
    Given I have a notebook "WikiList NB"
    And I have a note "Grammar" under notebook "WikiList NB" with content:
      """
      Grammar body.
      """
    And I have a note "Syntax" under notebook "WikiList NB" with content:
      """
      Syntax body.
      """
    And I have a note "WikiList Carrier" under notebook "WikiList NB" with content:
      """
      ---
      topics: ["[[Grammar]]", "practice", "[[Syntax]]"]
      ---

      Source body.
      """
    When I visit note "WikiList Carrier"
    Then the wiki link "<target>" should open the note titled "<target>"
    And I should be at note "<target>"

    Examples:
      | target  |
      | Grammar |
      | Syntax  |

  Scenario: References show the property types and the body line the referring note links through
    Given I have a notebook "RefTypes NB"
    And I have a note "RefTypes Target" under notebook "RefTypes NB" with content:
      """
      Target body.
      """
    And I have a note "RefTypes Source" under notebook "RefTypes NB" with content:
      """
      origin
      """
    And I have a note "RefTypes Other" under notebook "RefTypes NB" with content:
      """
      origin
      """
    When I update note "RefTypes Source" content using markdown to become:
      """
      ---
      prerequisite: "[[RefTypes Target]]"
      ---

      Source body.
      """
    And I update note "RefTypes Other" content using markdown to become:
      """
      See [[RefTypes Target]].
      """
    And I visit note "RefTypes Target"
    Then I should see "RefTypes Source" labelled "via its prerequisite" in the References section
    And I should see "RefTypes Other" without a label in the References section
    And I should see "RefTypes Other" with the excerpt "See [[RefTypes Target]]." in the References section
    And I should see "RefTypes Source" without an excerpt in the References section

  Scenario: A saved list wiki link stays navigable with its property panel open
    Given I have a notebook "WikiList Expanded NB"
    And I have a note "Grammar" under notebook "WikiList Expanded NB" with content:
      """
      Grammar body.
      """
    And I have a note "WikiList Carrier" under notebook "WikiList Expanded NB" with content:
      """
      ---
      topics: ["[[Grammar]]", "practice"]
      ---

      Source body.
      """
    When I visit note "WikiList Carrier"
    And I open the property panel for property "topics"
    Then the rich note property "topics" should be focused with its property panel open
    And the wiki link "Grammar" should open the note titled "Grammar"
    And I should be at note "Grammar"

  Scenario: A live property wiki link opens the property panel
    Given I have a notebook "WikiProp Live NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Live NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Live NB" with content:
      """
      origin
      """
    When I update note "WikiProp Carrier" content using markdown to become:
      """
      See [[WikiProp Moon#prop:topic]].
      """
    Then I should see the note content rendered as:
      | Kind           | Text                     |
      | live wiki link | WikiProp Moon#prop:topic |
    And the wiki link "WikiProp Moon#prop:topic" should open property "topic" of note "WikiProp Moon"
    And the rich note property "topic" should be focused with its property panel open

  Scenario: A live property wiki in a property value opens the property panel
    Given I have a notebook "WikiProp Value NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Value NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Value NB" with content:
      """
      ---
      see: "[[WikiProp Moon#prop:topic]]"
      ---

      origin
      """
    When I visit note "WikiProp Carrier"
    Then the wiki link "WikiProp Moon#prop:topic" should open property "topic" of note "WikiProp Moon"
    And the rich note property "topic" should be focused with its property panel open

  Scenario: An unresolved property wiki does not navigate
    Given I have a notebook "WikiProp Dead NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Dead NB" with content:
      """
      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Dead NB" with content:
      """
      origin
      """
    When I update note "WikiProp Carrier" content using markdown to become:
      """
      See [[WikiProp Moon#prop:topic]].
      """
    Then I should see the note content rendered as:
      | Kind           | Text                     |
      | dead wiki link | WikiProp Moon#prop:topic |
    When I follow the dead wiki link "WikiProp Moon#prop:topic"
    Then I should be at note "WikiProp Carrier"

  Scenario: Removing the target property makes a cached property wiki unresolved
    Given I have a notebook "WikiProp Stale Remove NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Stale Remove NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Stale Remove NB" with content:
      """
      See [[WikiProp Moon#prop:topic]].
      """
    When I update note "WikiProp Moon" content using markdown to become:
      """
      Moon body.
      """
    And I visit note "WikiProp Carrier"
    Then I should see the note content rendered as:
      | Kind           | Text                     |
      | dead wiki link | WikiProp Moon#prop:topic |
    When I follow the dead wiki link "WikiProp Moon#prop:topic"
    Then I should be at note "WikiProp Carrier"

  Scenario: Renaming the target property makes a cached property wiki unresolved
    Given I have a notebook "WikiProp Stale Rename NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Stale Rename NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Stale Rename NB" with content:
      """
      See [[WikiProp Moon#prop:topic]].
      """
    When I update note "WikiProp Moon" content using markdown to become:
      """
      ---
      subject: luna
      ---

      Moon body.
      """
    And I visit note "WikiProp Carrier"
    Then I should see the note content rendered as:
      | Kind           | Text                     |
      | dead wiki link | WikiProp Moon#prop:topic |
    When I follow the dead wiki link "WikiProp Moon#prop:topic"
    Then I should be at note "WikiProp Carrier"

  Scenario: Removing a self-targeted property makes a cached property wiki unresolved
    Given I have a notebook "WikiProp Stale Self NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Stale Self NB" with content:
      """
      ---
      topic: luna
      ---

      See [[WikiProp Moon#prop:topic]].
      """
    When I update note "WikiProp Moon" content using markdown to become:
      """
      See [[WikiProp Moon#prop:topic]].
      """
    Then I should see the note content rendered as:
      | Kind           | Text                     |
      | dead wiki link | WikiProp Moon#prop:topic |
    When I follow the dead wiki link "WikiProp Moon#prop:topic"
    Then I should be at note "WikiProp Moon"

  Scenario: Renaming a referenced note keeps the property wiki suffix and display text
    Given I have a notebook "WikiProp Rename NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Rename NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Rename NB" with content:
      """
      See [[WikiProp Moon#prop:topic|shown]].
      """
    When I route to the note "WikiProp Moon"
    And I set the note title to "WikiProp Luna" keeping visible reference text
    And I route to the note "WikiProp Carrier"
    Then the wiki link "shown" should open property "topic" of note "WikiProp Luna"
    And the rich note property "topic" should be focused with its property panel open

  @mockBrowserTime
  Scenario: Moving a referenced note across notebooks keeps the property wiki suffix and display text
    Given I have a notebook "WikiProp Move Old NB"
    And I have a note "WikiProp Moon" under notebook "WikiProp Move Old NB" with content:
      """
      ---
      topic: luna
      ---

      Moon body.
      """
    And I have a note "WikiProp Carrier" under notebook "WikiProp Move Old NB" with content:
      """
      See [[WikiProp Moon#prop:topic|shown]].
      """
    And I have a notebook "WikiProp Move New NB"
    When I route to the note "WikiProp Moon"
    And I move the current note to notebook "WikiProp Move New NB" root
    And I route to the note "WikiProp Carrier"
    Then the wiki link "shown" should open property "topic" of note "WikiProp Moon"
    And the rich note property "topic" should be focused with its property panel open
