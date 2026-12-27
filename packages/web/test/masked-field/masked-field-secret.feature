Feature: Secret masked fields
  Masked fields can conceal their formatted values while retaining mask and form behavior.

  Scenario Outline: Revealing and editing preserves masked and submitted values
    Given a secret masked field with "<format>" submission
    When the masked field renders
    Then the secret masked field is concealed and submits "<initial>"
    When the user reveals the secret masked field
    And the user edits the revealed masked value
    Then the secret masked field displays "987-65-4321" and submits "<edited>"
    When the user conceals the secret masked field
    Then the secret masked field is concealed and submits "<edited>"

    Examples:
      | format | initial     | edited      |
      | raw    | 123456789   | 987654321   |
      | masked | 123-45-6789 | 987-65-4321 |

  Scenario: Reveal can be deferred while loading authorized content
    Given a secret masked field with "raw" submission
    When the masked field renders
    And the application defers secret masked field reveal
    And the user reveals the secret masked field
    Then the secret masked field is concealed and submits "123456789"
    And the secret masked field reports a canceled reveal
    When the application loads the secret masked value
    Then the secret masked field displays "987-65-4321" and submits "987654321"
    And the secret masked field reports the completed reveal

  Scenario: A concealed masked field resets and submits through its form
    Given a secret masked field with "masked" submission
    When the masked field renders
    And the user reveals the secret masked field
    And the user edits the revealed masked value
    And the user conceals the secret masked field
    And the secret masked field form is reset and submitted
    Then the secret masked field is concealed and submits "123-45-6789"
    And the secret masked field form submitted "123-45-6789"

  Scenario: Reset clears validation feedback for an on-demand secret
    Given an empty secret masked field that loads a required value
    When the masked field renders
    And the application loads a required secret masked field value
    And the user reveals the secret masked field
    And the user clears the secret masked field and triggers validation feedback
    And the user resets the secret masked field form
    Then the secret masked field is valid without validation feedback

  Scenario: Reset preserves a manual secret masked field error
    Given a secret masked field with a manual error
    When the masked field renders
    Then the secret masked field shows its manual error
    When the user resets the secret masked field form
    Then the secret masked field shows its manual error

  Scenario: A loading indicator prevents repeat activation and preserves focus
    Given a secret masked field with a loading indicator
    When the masked field renders
    And the application starts loading the secret masked field
    Then the secret masked field loading indicator is visible and the toggle retains focus
    When the user attempts to reveal the loading secret masked field
    Then the secret masked field remains concealed without a toggle request

  Scenario: Concealed validation and focus target the visibility button
    Given an empty required secret masked field
    When the masked field renders
    Then secret masked field focus and validation target the visibility button

  Scenario: Incomplete masked values remain invalid when concealed
    Given a secret masked field with "raw" submission
    When the masked field renders
    And the user reveals the secret masked field
    And the user enters an incomplete secret masked value
    Then the secret masked value is incomplete
    When the user conceals the secret masked field
    Then the secret masked value is incomplete
    And validation targets the secret masked field visibility button

  Scenario: Toggling secret availability preserves the input and its mask state
    Given a secret masked field with "raw" submission
    When the masked field renders
    Then changing secret masked field availability preserves input identity and validity

  Scenario: Read-only secrets can be revealed and disabled secrets cannot
    Given a read-only secret masked field
    When the masked field renders
    And the user reveals the secret masked field
    Then the revealed masked input remains read-only
    When the application disables the secret masked field
    Then the secret masked field has no visibility button

  Scenario: Invalid variants use blackout
    Given a secret masked field without replacement content
    When the masked field renders
    And the application sets an invalid secret masked field variant
    Then the secret masked field uses blackout and its input is inert

  Scenario: Generated secret masks follow the formatted value
    Given a masked field with a generated secret mask
    When the masked field renders
    Then the generated masked field secret placeholder is "●●●-●●-6789"
    When the user reveals the secret masked field
    And the user edits the revealed masked value
    And the user conceals the secret masked field
    Then the generated masked field secret placeholder is "●●●-●●-4321"
    When the application resets the generated masked field form
    Then the generated masked field secret placeholder is "●●●-●●-6789"

  Scenario: Conceal on blur keeps focus within the field and conceals after focus leaves
    Given a secret masked field that conceals on blur
    When the masked field renders
    And the user reveals the secret masked field
    When focus moves within the secret masked field
    Then the secret masked field remains revealed
    When focus leaves the secret masked field
    Then the secret masked field is concealed and submits "123456789"

  Scenario: Explicit, custom, and empty masked placeholders take precedence
    Given a generated secret masked field
    When the masked field renders
    And the application supplies a custom secret masked field formatter
    Then the generated masked field secret placeholder is "Length: 11"
    When the application sets the secret masked field replacement to "Safe code"
    Then the generated masked field secret placeholder is "Safe code"
    When the application sets the secret masked field replacement to ""
    Then the generated masked field secret placeholder is "Length: 11"
    When the application supplies an empty secret masked field formatter
    Then the generated masked field secret placeholder is empty

  Scenario: Visible counts and fixed-length masked placeholders are configurable
    Given a generated secret masked field
    When the masked field renders
    And the application configures secret masked field mask counts
    Then the generated masked field secret placeholder is "1●●-●●-6789"
    When the application selects a fixed-length full secret masked field
    Then the generated masked field secret placeholder is "●●●●●"

  Scenario: Invalid masked secret variants and masks reset safely
    Given a generated secret masked field
    When the masked field renders
    And the application sets an invalid secret masked field mask
    Then the generated masked field secret placeholder is "●●●-●●-●●●●"
    When the application sets an invalid secret masked field variant
    Then the secret masked field uses blackout and its input is inert

  Scenario: Alternative masks follow revealed edits and concealment
    Given a secret masked field with alternative masks
    When the masked field renders
    And the user reveals the secret masked field
    And the user enters "AB-cd"
    And the user conceals the secret masked field
    Then the alternative masked field secret placeholder is "●●●●●"
    When the user reveals the secret masked field
    Then the alternative masked field displays "AB-cd"

  Scenario: Loading and disabling masked secrets preserve lifecycle state
    Given a generated secret masked field
    When the masked field renders
    And the application starts loading the lifecycle secret masked field
    And the user attempts to reveal the lifecycle loading secret masked field
    Then the secret masked field remains concealed without a toggle request
    When the application finishes loading and disables the secret masked field
    Then the secret masked field is concealed without a visibility button

  Scenario: Custom secret masked labels and concealed submission
    Given a secret masked field with custom labels
    When the masked field renders
    Then the secret masked field offers the custom reveal label
    When the user reveals the custom labeled secret masked field
    Then the secret masked field offers the custom conceal label
