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

  Scenario: Explicit, custom, and empty number placeholders take precedence
    Given a generated secret number field
    When the number field renders
    And the application supplies a custom secret number field formatter
    Then the generated secret number placeholder is "Length: 8"
    When the application sets the secret number field replacement to "Safe amount"
    Then the generated secret number placeholder is "Safe amount"
    When the application sets the secret number field replacement to ""
    Then the generated secret number placeholder is "Length: 8"
    When the application supplies an empty secret number field formatter
    Then the generated secret number placeholder is empty

  Scenario: Visible counts, fixed-length, and invalid number masks are configurable
    Given a generated secret number field
    When the number field renders
    And the application configures secret number field mask counts
    Then the generated secret number placeholder is "1.●●●,56"
    When the application selects a fixed-length full secret number mask
    Then the generated secret number placeholder is "●●●●●"
    When the application sets an invalid secret number mask
    Then the generated secret number placeholder is "●.●●●,●●"

  Scenario: Rounded and negative secret number values update their placeholders
    Given a precision secret number field
    When the number field renders
    Then the generated secret number placeholder is "●,●●●.●●"
    When the application changes the secret number field value to "-9876.54"
    And the generated secret number placeholder is "-●,●●●.●●"

  Scenario: Secret number stepping respects bounds and precision
    Given a bounded precision secret number field
    When the number field renders
    And the user reveals the secret number field
    Then the secret number step buttons respect its bounds
    When the user increments and decrements the secret number
    Then the secret number remains within bounds and precision

  Scenario: Loading and disabling number secrets preserve lifecycle state
    Given a generated secret number field
    When the number field renders
    And the application defers secret number field reveal
    And the user reveals the secret number field
    Then the secret number field remains concealed while loading
    When the application finishes loading and disables the secret number field
    Then the secret number field is concealed without a visibility button

  Scenario: Custom number secret labels and programmatic values stay synchronized
    Given a secret number field with custom labels
    When the number field renders
    Then the secret number field offers the custom reveal label
    When the user reveals the custom labeled secret number field
    Then the secret number field offers the custom conceal label
    When the user conceals the custom labeled secret number field
    When the application changes the secret number field while concealed
    Then the concealed number placeholder follows the new value
