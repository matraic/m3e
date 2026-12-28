Feature: Number field
  Number fields provide numeric values with native input behavior by default and optional locale formatting.

  Scenario: Precision validation messages retain their language

    Given a French number field with excessive precision
    Then the number field validation error is "Enter a number with no more than 2 fractional digits." in language "en"
    When French number field validation messages are registered
    Then the number field validation error is "Au plus 2 décimales." in language "fr"

  Scenario: Numeric values participate in forms and reset
    Given a number field with an initial value in a form
    When the number field renders
    Then numeric value changes and form reset synchronize immediately

  Scenario: Blurring a native number removes a trailing decimal
    Given a number field with an initial value in a form
    When the number field renders
    Then the native number field displays its committed value without a trailing decimal

  Scenario: Blurring a native number preserves incomplete input
    Given a number field with an initial value in a form
    When the number field renders
    Then incomplete native number input remains invalid on blur

  Scenario: Programmatic values update required feedback after validation
    Given a required clearable number field in a form
    When the number field renders
    Then programmatic number values preserve required feedback timing

  Scenario: Locale formatting groups digits and preserves numeric form values
    Given a number field with localized formatting
    When the number field renders
    Then localized values format for display and submit as numbers

  Scenario: Number formatting follows the document language
    Given a number field with localized formatting
    When the number field renders
    Then the number field uses the document language for formatting and parsing

  Scenario: A language change waits for a focused edit to finish
    Given a number field with localized formatting
    When the number field renders
    And the user edits a number while its language changes
    Then the number is parsed in the original language and displayed in the new language

  Scenario: An incomplete localized edit keeps its language until completed
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the user leaves an incomplete number while its language changes
    Then the number can be completed using its original language

  Scenario: Grouping and fractional formatting remain usable during editing
    Given a number field with localized formatting
    When the number field renders
    Then editing preserves formatting and the caret

  Scenario Outline: Typing before a leading zero replaces it
    Given a number field with localized formatting
    When the number field renders
    And the application sets the number field value to "<initial>"
    And the user types "<digit>" in the number field at caret <position>
    Then the number field displays "<display>" with value "<value>" and caret <caret>

    Examples:
      | initial | digit | position | display | value | caret |
      | 0       | 1     | 0        | 1,00    | 1     | 1     |
      | 0.25    | 1     | 0        | 1,25    | 1.25  | 1     |
      | -0.25   | 1     | 1        | -1,25   | -1.25 | 2     |
      | 0       | 12    | 0        | 12,00   | 12    | 2     |
      | 10      | 1     | 1        | 110,00  | 110   | 2     |

  Scenario: Typing before zero without a decimal replaces it
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the application sets the number field value to "0"
    And the user types "1" in the number field at caret 0
    Then the number field displays "1" with value "1" and caret 1

  Scenario: Typing before a localized leading zero replaces it
    Given a number field with localized formatting
    When the number field renders
    And the browser language changes to Arabic for the number field
    And the application sets the number field value to "0.25"
    And the user types "١" in the number field at caret 0
    Then the number field displays "١٫٢٥" with value "1.25" and caret 1

  Scenario: Canceling beforeinput prevents replacing a leading zero
    Given a number field with localized formatting
    When the number field renders
    And the application sets the number field value to "0"
    And the application cancels the next number field edit
    And the user types "1" in the number field at caret 0
    Then the number field displays "0,00" with value "0" and caret 0

  Scenario Outline: Typing the decimal separator moves to the existing decimal
    Given a number field with localized formatting
    When the number field renders
    And the application observes number field edits
    And the user types "," in the number field at caret <position>
    Then the number field displays "1.234,50" with value "1234.5" and caret 6
    And the number field emits no input event

    Examples:
      | position |
      | 0        |
      | 3        |
      | 5        |
      | 8        |

  Scenario: Canceling beforeinput prevents moving to the decimal
    Given a number field with localized formatting
    When the number field renders
    And the application cancels the next number field edit
    And the user types "," in the number field at caret 0
    Then the number field displays "1.234,50" with value "1234.5" and caret 0

  Scenario: Typing the decimal separator inserts it when missing
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the application sets the number field value to "1234"
    And the user types "," in the number field at caret 5
    Then the number field displays "1.234," with value "1234" and caret 6

  Scenario Outline: Repeated Backspace clears a formatted value
    Given a number field with localized formatting
    When the number field renders
    And the application sets the number field value to "<initial>"
    And the user presses Backspace <presses> times from the end of the number field
    Then the number field is empty with a null value

    Examples:
      | initial | presses |
      | 0       | 3       |
      | 0.05    | 3       |
      | 1       | 3       |
      | -1      | 3       |
      | 10.05   | 4       |
      | 1234.5  | 6       |

  Scenario: Repeated Backspace clears a localized formatted value
    Given a number field with localized formatting
    When the number field renders
    And the browser language changes to Arabic for the number field
    And the application sets the number field value to "-1"
    And the user presses Backspace 3 times from the end of the number field
    Then the number field is empty with a null value

  Scenario Outline: Repeated Backspace clears a formatted integer
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the application sets the number field value to "<initial>"
    And the user presses Backspace 8 times from the end of the number field
    Then the number field is empty with a null value

    Examples:
      | initial |
      | 0       |
      | 1       |
      | -1      |
      | 1234    |
      | -1234   |

  Scenario: Backspace clears a localized negative integer
    Given a number field with localized formatting
    When the number field renders
    And the browser language changes to Arabic for the number field
    And the application removes the minimum fraction digits
    And the application sets the number field value to "-1"
    And the user presses Backspace 8 times from the end of the number field
    Then the number field is empty with a null value

  Scenario Outline: Backspace clears the last digit with a trailing decimal separator
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the application sets the number field value to "<value>"
    And the user types "," in the number field at caret <integerEnd>
    And the user presses "Backspace" in the number field with selection <position> to <position>
    Then the number field is empty with a null value

    Examples:
      | value | integerEnd | position |
      | 0     | 1          | 1        |
      | 1     | 1          | 1        |
      | 1     | 1          | 2        |
      | -1    | 2          | 2        |
      | -1    | 2          | 3        |

  Scenario Outline: Canceling beforeinput prevents clearing a formatted value
    Given a number field with localized formatting
    When the number field renders
    And the application sets the number field value to "<value>"
    And the application cancels the next number field edit
    And the user presses "Backspace" in the number field with selection 1 to 1
    Then the number field displays "<value>,00" with value "<value>" and caret 1

    Examples:
      | value |
      | 0     |
      | 1     |

  Scenario Outline: Deleting the last integer digit preserves a nonzero fraction
    Given a number field with localized formatting
    When the number field renders
    And the application sets the number field value to "1.5"
    And the user presses "Backspace" in the number field with selection <position> to <position>
    Then the number field displays "0,50" with value "0.5" and caret 0

    Examples:
      | position |
      | 1        |
      | 2        |

  Scenario Outline: Deleting across the decimal separator removes the adjacent digit
    Given a number field with localized formatting
    When the number field renders
    And the application observes number field edits
    And the user presses "<key>" in the number field with selection <start> to <end>
    Then the number field displays "<display>" with value "<value>" and caret <caret>
    And the number field emits one input event

    Examples:
      | key       | start | end | display  | value  | caret |
      | Backspace | 6     | 6   | 123,50   | 123.5  | 3     |
      | Delete    | 5     | 5   | 1.234,00 | 1234   | 6     |
      | Backspace | 5     | 6   | 123,50   | 123.5  | 3     |
      | Delete    | 5     | 6   | 1.234,00 | 1234   | 6     |

  Scenario: Canceling beforeinput prevents deletion across the decimal separator
    Given a number field with localized formatting
    When the number field renders
    And the application cancels the next number field edit
    And the user presses "Backspace" in the number field with selection 6 to 6
    Then the number field displays "1.234,50" with value "1234.5" and caret 6

  Scenario: Canceling beforeinput preserves a selected decimal separator
    Given a number field with localized formatting
    When the number field renders
    And the application cancels the next number field edit
    And the user presses "Delete" in the number field with selection 5 to 6
    Then the number field displays "1.234,50" with value "1234.5" and selection 5 to 6

  Scenario: Deleting across a localized decimal separator removes a localized digit
    Given a number field with localized formatting
    When the number field renders
    And the browser language changes to Arabic for the number field
    And the user presses "Backspace" in the number field with selection 6 to 6
    Then the number field displays "١٢٣٫٥٠" with value "123.5" and caret 3

  Scenario: Deleting across a decimal separator without an adjacent digit preserves the value
    Given a number field with localized formatting
    When the number field renders
    And the application removes the minimum fraction digits
    And the user enters a number with a trailing decimal separator
    And the application observes number field edits
    And the user presses "Delete" in the number field with selection 5 to 5
    Then the number field displays "1.234," with value "1234" and caret 6
    And the number field emits no input event

  Scenario: Deleting a selection containing a decimal separator and digits removes the selection
    Given a number field with localized formatting
    When the number field renders
    And the user presses "Delete" in the number field with selection 4 to 7
    Then the number field displays "1.230,00" with value "1230" and caret 4

  Scenario Outline: Deleting a group separator preserves the value
    Given a number field with localized formatting
    When the number field renders
    And the application observes number field edits
    And the user presses "<key>" in the number field with selection <start> to <end>
    Then the number field displays "<display>" with value "<value>" and caret <caret>
    And the number field emits one input event

    Examples:
      | key       | start | end | display  | value  | caret |
      | Backspace | 2     | 2   | 1.234,50 | 1234.5 | 1     |
      | Delete    | 1     | 1   | 1.234,50 | 1234.5 | 2     |
      | Backspace | 1     | 2   | 1.234,50 | 1234.5 | 1     |
      | Delete    | 1     | 2   | 1.234,50 | 1234.5 | 1     |

  Scenario: Canceling beforeinput prevents deletion across a selected group separator
    Given a number field with localized formatting
    When the number field renders
    And the application cancels the next number field edit
    And the user presses "Delete" in the number field with selection 1 to 2
    Then the number field displays "1.234,50" with value "1234.5" and selection 1 to 2

  Scenario: Deleting a selection containing a group separator and digits removes the digits
    Given a number field with localized formatting
    When the number field renders
    And the user presses "Delete" in the number field with selection 0 to 3
    Then the number field displays "34,50" with value "34.5" and caret 0

  Scenario: Formatted fields retain native accessibility and reset canonical form values
    Given a number field with localized formatting
    When the number field renders
    Then the native editor remains labeled and formatted form values reset correctly

  Scenario: Formatting can be toggled without replacing the native editor
    Given a number field with localized formatting
    When the number field renders
    Then formatting changes preserve the value and custom validation

  Scenario: Grouping modes follow or override the browser locale preference
    Given a number field using a Spanish browser language
    When the number field renders
    Then grouping modes control the displayed separators

  Scenario: Invalid grouping values default to none
    Given a number field using a Spanish browser language
    When the number field renders
    Then invalid grouping attributes and properties default to none

  Scenario: Custom separators override locale formatting and parsing
    Given a number field with custom separators
    When the number field renders
    Then custom separators format and parse numeric values

  Scenario: Deleting a custom group separator preserves the value
    Given a number field with custom separators
    When the number field renders
    And the user presses "Delete" in the number field with selection 1 to 1
    Then the number field displays "1_234.5" with value "1234.5" and caret 2

  Scenario: Deleting across a custom decimal separator removes the adjacent digit
    Given a number field with custom separators
    When the number field renders
    And the user presses "Delete" in the number field with selection 5 to 5
    Then the number field displays "1_234." with value "1234" and caret 6

  Scenario: Typing a custom decimal separator moves to the existing decimal
    Given a number field with custom separators
    When the number field renders
    And the user types "." in the number field at caret 1
    Then the number field displays "1_234.5" with value "1234.5" and caret 6

  Scenario: Precision limits typed decimals and minimum fraction digits format display
    Given a number field with precision and minimum fraction digits
    When the number field renders
    Then precision blocks excess decimals and formatting respects its limit

  Scenario: Blurring commits a rounded value without editing
    Given a number field with an over-precision value
    When the number field renders
    Then focusing and blurring commits the displayed value

  Scenario: Blurring a readonly field preserves its value
    Given a number field with an over-precision value
    When the number field renders
    Then focusing and blurring the readonly field preserves its value

  Scenario: Over-precision composed input is preserved until committed
    Given a number field with an over-precision value
    When the number field renders
    Then composed input is preserved during editing and rounded once when committed

  Scenario: Invalid fractional digit settings revert to their defaults
    Given a number field with precision and minimum fraction digits
    When the number field renders
    Then invalid fractional digit attributes and properties default to null

  Scenario: Formatted fields retain and clear incomplete numeric input
    Given a required clearable number field with grouping
    When the number field renders
    And the user starts an incomplete negative number
    Then formatted incomplete input remains invalid and can be cleared

  Scenario: Native constraints use numeric properties and the initial step base
    Given a number field with numeric constraints
    When the number field renders
    Then the number field reports native range and step validity

  Scenario: Numeric attributes use standard number conversion
    Given a clearable number field in a form
    When the number field renders
    Then numeric attributes use standard conversion and retain the step base

  Scenario: Invalid numeric constraints use native behavior
    Given a clearable number field in a form
    When the number field renders
    Then invalid numeric constraints do not restrict the field

  Scenario: Number field APIs work before connection and before the first update
    Given a clearable number field in a form
    When the number field renders
    Then a new number field synchronizes validity and values before rendering

  Scenario: Step methods use native number input behavior
    Given a number field with numeric constraints
    When the number field renders
    Then stepping updates the numeric value and form without editing events

  Scenario: Step buttons respect constraints and dispatch editing events
    Given a number field with numeric constraints
    When the number field renders
    Then the step buttons update the form and respect constraints and canceled edits

  Scenario: Stepping respects precision and fractional bounds
    Given a number field with numeric constraints
    When the number field renders
    Then unavailable steps disable the buttons and ignore arrow keys

  Scenario: Step button icons can be customized
    Given a number field with custom step icons
    When the number field renders
    Then the custom icons retain step button behavior and restore the defaults when removed

  Scenario: Step buttons support arbitrary decimal values
    Given a clearable number field in a form
    When the number field renders
    Then the step buttons change arbitrary decimals by one within the bounds

  Scenario: Step buttons respect disabled and readonly states
    Given a clearable number field in a form
    When the number field renders
    Then the step buttons support keyboard activation and respect disabled and readonly states

  Scenario: Incomplete input survives rendering and can be completed
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then the incomplete number remains invalid and can be completed after a rerender

  Scenario: Incomplete input can be cleared
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then clearing removes the incomplete entry and reports the clear events

  Scenario: An incomplete number keeps its label floated after blur
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then blurring preserves the incomplete entry and its floated label

  Scenario: Native input events and cancellation are forwarded
    Given a clearable number field in a form
    When the number field renders
    Then the number field forwards editing events and supports canceling beforeinput

  Scenario: Readonly and disabled fields retain native form behavior
    Given a clearable number field in a form
    When the number field renders
    Then readonly and disabled states control editing, validation, and submission

  Scenario: A read-only number field displays a forced error
    Given a read-only number field with a forced error
    When the number field renders
    Then the read-only number field presents and clears its forced error

  Scenario: Enter submits a number field form
    Given a number field with a submit button
    When the number field renders
    Then pressing Enter submits the form with its numeric value

  Scenario: A second numeric field blocks implicit submission without a submit button
    Given two number fields in a form without a submit button
    When the number field renders
    Then pressing Enter does not submit the form

  Scenario Outline: Custom text-like controls block implicit submission together
    Given a form with a "<first>" and a "<second>" control
    When the number field renders
    Then pressing Enter in the first control does not submit the form

    Examples:
      | first        | second           |
      | number-field | text-field       |
      | text-field   | number-field     |
      | number-field | date-field       |
      | number-field | date-input       |
      | text-field   | date-field       |
      | text-field   | date-input       |

  Scenario: Non-text-like custom controls do not block implicit submission
    Given a number field with a textarea, select, and checkbox
    When the number field renders
    Then pressing Enter submits the form without a submit button

  Scenario Outline: Custom controls can opt in to blocking implicit submission
    Given a clearable number field in a form
    When the number field renders
    Then a custom form control with its blocker property set to "<marker>" causes submission to be "<submitted>"

    Examples:
      | marker | submitted |
      | true   | no        |
      | false  | yes       |

  Rule: Number fields synchronize form lifecycle state

    Scenario: A disabled fieldset controls submission and validation
      Given a required number field in a disabled fieldset
      When the number field renders
      Then the fieldset controls the number field's form state

    Scenario: Reset works before the first render
      Given a clearable number field in a form
      When the number field renders
      Then a newly connected number field resets its initial value before rendering

    Scenario: Form data and validity update immediately
      Given a clearable number field in a form
      When the number field renders
      Then number field changes immediately update form data and form validity

    Scenario: Autofill synchronizes a number field without an input event
      Given a required clearable number field in a form
      When the number field renders
      And the browser autofills the number field input without an input event
      Then the number field value, form data, validity and label reflect the autofilled number
      When the browser clears the number field input's autofill state and value
      Then the number field value, form data, validity and label reflect the empty number

    Scenario: Autofill formats a localized number field
      Given a number field with grouping in a form
      When the number field renders
      And the browser autofills the grouped number field without an input event
      Then the autofilled number is formatted and submitted

  Rule: Number field implicit submission validates forms

    Scenario Outline: Enter validates before submitting the number field
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter reports the invalid number field and submits when valid

      Examples:
        | submitter |
        | native    |
        | m3e       |
        | none      |

    Scenario Outline: Validation overrides allow an invalid number field to submit
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter submits the invalid number field without validation

      Examples:
        | submitter         |
        | form-novalidate   |
        | button-novalidate |
        | m3e-novalidate    |
        | none-novalidate   |

    Scenario Outline: Enter validates other controls from the number field
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then another invalid control prevents number field submission

      Examples:
        | submitter |
        | native    |
        | none      |

    Scenario: Number field submission respects cancellation and modifiers
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then canceled and modified Enter and disabled or canceled buttons do not submit the number field form

    Scenario: A custom validity error prevents number field submission
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then custom validity prevents number field submission until cleared

    Scenario: An incomplete number prevents implicit submission
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then an incomplete number prevents submission until complete

    Scenario Outline: Number field Enter uses an externally associated submitter
      Given a required number field with an external "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter submits the number field form using the external submitter

      Examples:
        | submitter |
        | native    |
        | image     |

