Feature: Secret number fields
  Number fields can conceal numeric values without changing form behavior.

  Scenario: Concealed values preserve form data and prevent user edits
    Given a secret number field with a saved value
    When the number field renders
    Then the secret number field is concealed and its step buttons are disabled
    And the secret number field submits its saved value
    When the user reveals the secret number field
    Then the secret number field can be edited and stepped
    When the user conceals the secret number field
    Then the secret number field is concealed and its step buttons are disabled
    And the secret number field submits its saved value

  Scenario: Generated masks follow formatted values and resets
    Given a formatted secret number field
    When the number field renders
    Then the secret number placeholder matches the formatted value
    When the application changes the formatted secret number
    Then the secret number placeholder matches the formatted value
    When the application resets the secret number form
    Then the secret number placeholder matches the formatted value

  Scenario: Formatted secret values can be edited and cleared
    Given a formatted secret number field
    When the number field renders
    And the user reveals the secret number field
    And the application sets the number field value to "0"
    And the user types "1" in the number field at caret 0
    Then the number field displays "1,00" with value "1" and caret 1
    When the user presses Backspace 3 times from the end of the number field
    Then the number field is empty with a null value
    When the user conceals the secret number field
    Then the secret number placeholder is empty

  Scenario: Backspace clears a grouped secret value without fixed fraction digits
    Given a grouped secret number field without fixed fraction digits
    When the number field renders
    And the user reveals the secret number field
    And the user presses Backspace 8 times from the end of the number field
    Then the number field is empty with a null value
    When the user conceals the secret number field
    Then the secret number placeholder is empty

  Scenario: Blurring a grouped secret value removes a trailing decimal separator
    Given a grouped secret number field without fixed fraction digits
    When the number field renders
    And the user reveals the secret number field
    And the user enters a secret number with a trailing decimal separator
    And the secret number field loses focus
    Then the secret number field displays the committed value "1"

  Scenario: Concealing a grouped secret value removes a trailing decimal separator
    Given a grouped secret number field without fixed fraction digits
    When the number field renders
    And the user reveals the secret number field
    And the user enters a secret number with a trailing decimal separator
    And the user conceals the secret number field
    Then the secret number field displays the committed value "1"
    And the secret number placeholder matches the committed value

  Scenario: Formatted incomplete entries are concealed
    Given a formatted secret number field
    When the number field renders
    And the user reveals the secret number field
    And the user starts an incomplete secret number
    And the user conceals the secret number field
    Then the incomplete secret number remains masked and invalid

  Scenario: Concealed validation focuses the visibility button
    Given an empty required secret number field
    When the number field renders
    Then secret number validation focuses the visibility button

  Scenario: Reset clears secret number validation feedback
    Given a required secret number field with an initial value
    When the number field renders
    And the user reveals the secret number field
    And the user clears and submits the secret number field
    Then the secret number field displays validation feedback
    When the application resets the secret number form
    Then the secret number validation feedback is cleared

  Scenario: Read-only secrets can be revealed and disabled secrets cannot
    Given a read-only secret number field
    When the number field renders
    And the user reveals the secret number field
    Then the secret number field remains read-only with disabled step buttons
    When the application disables the secret number field
    Then the secret number field is concealed without a visibility button

  Scenario: Loading can defer revealing the secret number field
    Given an empty secret number field with deferred loading
    When the number field renders
    And the application defers secret number field reveal
    And the user reveals the secret number field
    Then the secret number field remains concealed while loading
    When the application finishes loading the secret number field
    Then the secret number field can be edited and stepped

  Scenario: Conceal on blur keeps focus within the field and conceals after focus leaves
    Given a secret number field that conceals on blur
    When the number field renders
    And the user reveals the secret number field
    When focus moves within the secret number field
    Then the secret number field can be edited and stepped
    When focus leaves the secret number field
    Then the secret number field is concealed and its step buttons are disabled
