Feature: Secret date fields
  Date fields can conceal segmented values without changing form behavior.

  Scenario: Concealed fields preserve form values and prevent picker interaction
    Given a secret datetime field with a saved value
    When the date field renders
    Then the secret date field is concealed and its pickers are disabled
    And the secret date field submits its saved value
    When the user reveals the secret date field
    Then the secret date field segments and pickers are available
    When the user conceals the secret date field
    Then the secret date field is concealed and its pickers are disabled
    And the secret date field submits its saved value

  Scenario Outline: Concealing closes an open picker
    Given a secret datetime field with a saved value
    When the date field renders
    And the user reveals the secret date field
    And the user opens the secret date field "<picker>"
    And the application conceals the secret date field
    Then the secret date field "<picker>" is closed
    And the secret date field is concealed and its pickers are disabled

    Examples:
      | picker      |
      | calendar    |
      | time picker |

  Scenario: Generated masks follow displayed segments
    Given a secret date field with a generated mask
    When the date field renders
    Then the secret date placeholder masks the displayed segments
    When the application changes the secret date value
    Then the secret date placeholder masks the displayed segments
    When the application changes the secret date field's displayed segments
    Then the secret date placeholder masks the displayed segments
    When the application resets the secret date field form
    Then the secret date placeholder masks the displayed segments

  Scenario: Generated masks conceal partial date entries
    Given an empty secret date field with a generated mask
    When the date field renders
    And the user reveals the secret date field
    And the user partially enters a date
    And the user conceals the secret date field
    Then the secret date placeholder masks the displayed segments

  Scenario: Concealed required validation focuses the visibility button
    Given an empty required secret date field
    When the date field renders
    Then secret date field validation focuses the visibility button

  Scenario: Read-only secrets can be revealed and disabled secrets cannot
    Given a read-only secret date field
    When the date field renders
    And the user reveals the secret date field
    Then the secret date field remains read-only with disabled pickers
    When the application disables the secret date field
    Then the secret date field is concealed without a visibility button

  Scenario: Loading can defer revealing the secret date field
    Given an empty secret date field with deferred loading
    When the date field renders
    And the application defers secret date field reveal
    And the user reveals the secret date field
    Then the secret date field remains concealed while loading
    When the application finishes loading the secret date field
    Then the secret date field segments and pickers are available

  Scenario: Conceal on blur keeps focus within the field and conceals after focus leaves
    Given a secret date field that conceals on blur
    When the date field renders
    And the user reveals the secret date field
    When focus moves within the secret date field
    Then the secret date field segments and pickers are available
    When focus leaves the secret date field
    Then the secret date field is concealed and its pickers are disabled
