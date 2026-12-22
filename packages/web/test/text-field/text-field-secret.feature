Feature: Secret text fields
  Text fields can conceal sensitive content without changing their values or form behavior.

  Scenario: Secret inputs require revealing before editing
    Given a text field with secret content
    When the text field renders
    Then the secret text field is concealed
    And the secret text field value and form data are "0000 1234"
    When the user reveals the secret text field
    Then the secret text field is revealed
    And the secret text field value and form data are "0000 1234"
    When the user edits the revealed secret text field
    Then the secret text field value and form data are "0000 5678"
    When the user conceals the secret text field
    Then the secret text field is concealed
    And the secret text field value and form data are "0000 5678"

  Scenario: A concealed text field resets and submits through its form
    Given a text field with secret content
    When the text field renders
    And the user reveals the secret text field
    And the user edits the revealed secret text field
    And the user conceals the secret text field
    And the secret text field form is reset and submitted
    Then the secret text field is concealed
    And the secret text field form submitted "0000 1234"

  Scenario: Reset clears validation feedback for an on-demand secret
    Given an empty secret text field that loads a required value
    When the text field renders
    And the application loads a required secret text field value
    And the user reveals the secret text field
    And the user clears the secret text field and triggers validation feedback
    And the user resets the secret text field form
    Then the secret text field is valid without validation feedback

  Scenario: Secret content defaults to an opaque blackout
    Given a secret text field without replacement content
    When the text field renders
    Then the secret text field has a blackout and an inert input
    When the application sets an invalid secret variant
    Then the secret text field has a blackout and an inert input

  Scenario: Generated secret masks follow edits, programmatic changes, and form resets
    Given a text field with a generated secret mask
    When the text field renders
    Then the generated text field secret placeholder is "●●●●●6789"
    When the user reveals the secret text field
    And the user edits the generated secret text field
    And the user conceals the secret text field
    Then the generated text field secret placeholder is "●●●●●4321"
    When the application changes the generated secret text field value to "1234"
    Then the generated text field secret placeholder is "●●●●"
    When the application resets the generated secret text field form
    Then the generated text field secret placeholder is "●●●●●6789"

  Scenario: Explicit and custom placeholders take precedence over generated masks
    Given a text field with a generated secret mask
    When the text field renders
    And the application supplies a custom secret text field formatter
    Then the generated text field secret placeholder is "Length: 9"
    When the application sets the secret text field replacement to "Safe value"
    Then the generated text field secret placeholder is "Safe value"
    When the application sets the secret text field replacement to ""
    Then the generated text field secret placeholder is "Length: 9"
    When the application supplies an empty secret text field formatter
    Then the generated text field secret placeholder is empty and hides the input

  Scenario: Invalid secret mask names fall back to full masking
    Given a text field with a generated secret mask
    When the text field renders
    And the application sets an invalid secret text field mask
    Then the generated text field secret placeholder is "●●●●●●●●●"

  Scenario: Visible counts and full-mask length are configurable
    Given a text field with a generated secret mask
    When the text field renders
    And the application configures secret text field mask counts
    Then the generated text field secret placeholder is "1●●●●●●89"
    When the application selects a fixed-length full secret mask
    Then the generated text field secret placeholder is "●●●●●"

  Scenario: Revealing restores automatic label behavior for the current value
    Given a text field with secret content
    When the text field renders
    And the user reveals the secret text field
    Then the secret text field label is floating
    When the user edits the revealed secret text field to be empty
    And the user conceals the secret text field
    And the user reveals the secret text field
    Then the secret text field label is not floating
    When the user conceals the secret text field
    And the application supplies a secret text field value while concealed
    And the user reveals the secret text field
    Then the secret text field label is floating

  Scenario: A secret placeholder floats an otherwise empty text field label
    Given an empty secret text field without replacement content
    When the text field renders
    Then the secret text field label is not floating
    When the application sets the secret text field replacement to "   "
    Then the secret text field label is not floating
    When the application sets the secret text field replacement to "Hidden"
    Then the secret text field label is floating
    When the user reveals the secret text field
    Then the secret text field label is not floating
    When the user conceals the secret text field
    Then the secret text field label is floating
    When the application sets the secret text field replacement to ""
    Then the secret text field label is not floating
    When the application supplies a secret text field value while concealed
    Then the secret text field label is floating

  Scenario: Reveal can be deferred for authorized loading
    Given a text field with secret content
    When the text field renders
    And the application defers secret text field reveal
    And the user reveals the secret text field
    Then the secret text field is concealed
    When the user reveals the secret text field
    Then the secret text field has requested data once
    When the application supplies secret text field data
    Then the secret text field is revealed
    When the user conceals the secret text field
    Then the secret text field is concealed
    And secret text field lifecycle events describe completed changes without edit events

  Scenario: Programmatic reveal can also be canceled
    Given a text field with secret content
    When the text field renders
    And the application defers secret text field reveal
    And the application requests secret text field reveal
    Then the secret text field is concealed
    And the secret text field has requested data once

  Scenario: Initial reveal state does not dispatch lifecycle events
    Given an initially revealed secret text field
    When the text field renders
    Then the secret text field is revealed
    And the secret text field has not dispatched startup events

  Scenario: Concealed inputs direct focus and validation to the reveal control
    Given an empty required secret text field
    When the text field renders
    Then secret text field focus and validation target the reveal control
    And newly connected secret text fields can be focused and validated immediately

  Scenario: Secret visibility icons have distinct slots
    Given a secret text field with custom visibility icons
    When the text field renders
    Then the secret text field shows the "show" icon
    When the user reveals the secret text field
    Then the secret text field shows the "hide" icon

  Scenario: A supplied loading indicator replaces the visibility icon without losing focus
    Given a secret text field with a loading indicator
    When the text field renders
    Then the secret text field shows its custom visibility icon
    When the application starts loading secret text field content
    Then the secret text field shows its loading indicator and retains button focus
    And the secret loading indicator uses its own color
    And the secret loading indicator can be removed and restored
    When the user attempts to reveal the loading secret text field
    Then the secret text field remains concealed without a toggle request
    When the application finishes loading secret text field content
    Then the secret text field is revealed
    And the secret text field loading state is cleared

  Scenario: Loading without an indicator keeps the visibility icon
    Given a text field with secret content
    When the text field renders
    And the application starts loading secret text field content
    Then the secret text field keeps its visibility icon while loading
    When the application stops loading secret text field content
    Then the secret text field loading state is cleared
    When the user reveals the secret text field
    Then the secret text field is revealed

  Scenario Outline: A circular progress spinner fits the visibility button
    Given a secret text field with a "<variant>" circular progress spinner
    When the text field renders
    And the application starts loading secret text field content
    Then the secret text field shows its circular progress spinner inside the disabled button
    When the user attempts to reveal the loading secret text field
    Then the secret text field remains concealed without a toggle request

    Examples:
      | variant |
      | flat    |
      | wavy    |

  Scenario: Loading without an indicator keeps a custom visibility icon
    Given a secret text field with custom visibility icons
    When the text field renders
    And the application starts loading secret text field content
    Then the secret text field shows the "show" icon
    When the application stops loading secret text field content
    Then the secret text field shows the "show" icon

  Scenario: Read-only secret content can still be revealed
    Given a read-only secret text field
    When the text field renders
    And the user reveals the secret text field
    Then the secret text field is revealed
    And the revealed secret text field remains read-only

  Scenario: Password fields ignore secret mode and reuse the default icons
    Given a text field with secret content
    When the text field renders
    Then switching to a password bypasses secret mode and reuses the visibility icons

  Scenario: Changing secret availability preserves the native input
    Given a text field with secret content
    When the text field renders
    Then changing secret availability preserves input identity, value, selection and custom validity

  Scenario Outline: Secret presentations preserve field dimensions
    Given a secret text field with width "<width>"
    When the text field renders
    Then revealing and concealing the secret text field preserves its dimensions

    Examples:
      | width |
      | 180px |
      | 270px |
      | 420px |

  Scenario: Conceal on blur keeps focus within the field and conceals after focus leaves
    Given a text field with secret content that conceals on blur
    When the text field renders
    And the user reveals the secret text field
    When focus moves within the secret text field
    Then the secret text field is revealed
    When focus leaves the secret text field
    Then the secret text field is concealed

  Scenario: Secret content does not conceal on blur by default
    Given a text field with secret content and an outside focus target
    When the text field renders
    And the user reveals the secret text field
    When focus leaves the secret text field
    Then the secret text field is revealed

  Scenario: A late on-demand response does not reveal content after focus leaves
    Given a text field with secret content that conceals on blur
    When the text field renders
    And the application starts loading secret text field content
    When focus leaves the secret text field
    And the application finishes loading after focus leaves the secret text field
    Then the late secret text field response remains concealed
