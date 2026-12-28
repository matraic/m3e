Feature: Masked field
  Masked fields format text with mask patterns and submit raw values by default.

  Scenario: Mask validation messages retain their language and respect custom validity

    Given a French masked field with an incomplete value
    Then the masked field validation error is "The value is incomplete." in language "en"
    When French masked field validation messages are registered
    Then the masked field validation error is "Valeur incomplète." in language "fr"
    When the masked field receives a custom validation message
    Then the masked field validation error is "Erreur personnalisée" without an explicit language

  Scenario: Masked input formats as the user types and submits the raw value
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    Then the input is formatted and the form submits the raw value

  Scenario: An empty optional masked field is valid
    Given a masked SSN field form
    When the masked field renders
    Then the empty optional field remains valid

  Scenario Outline: Deleting across a separator removes the adjacent digit
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the user presses "<key>" with selection <start> to <end>
    Then the masked SSN is "<display>" with raw value "<value>" and caret <caret>

    Examples:
      | key       | start | end | display    | value    | caret |
      | Delete    | 3     | 3   | 123-56-789 | 12356789 | 4     |
      | Backspace | 4     | 4   | 124-56-789 | 12456789 | 2     |
      | Delete    | 3     | 4   | 123-56-789 | 12356789 | 4     |
      | Backspace | 3     | 4   | 124-56-789 | 12456789 | 2     |
      | Delete    | 2     | 5   | 125-67-89  | 1256789  | 2     |

  Scenario: Canceling beforeinput prevents deletion across a separator
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the application cancels masked field beforeinput
    And the user presses "Delete" with selection 3 to 3
    Then the masked SSN is "123-45-6789" with raw value "123456789" and caret 3

  Scenario: Deleting across a separator reports the updated value once
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the application observes masked field edit events
    And the user presses "Delete" with selection 3 to 3
    Then one input event reports the updated masked field value

  Scenario: Deleting across consecutive literals skips them
    Given a masked phone field form
    When the masked field renders
    And the user enters a phone number
    And the user presses "Delete" with selection 4 to 4
    Then the masked phone is "(123) 567-890" with raw value "123567890"

  Scenario: Formatted submission is selectable and incomplete masks are invalid
    Given a masked SSN field with formatted submission
    When the masked field renders
    And the user enters an incomplete SSN
    Then the field submits its formatted value and remains invalid
    When the user completes the SSN
    Then the complete masked value is valid

  Scenario: Required digit patterns constrain entry
    Given a masked digit field
    When the masked field renders
    And the user enters digits mixed with letters
    Then only the digits are accepted

  Scenario: Letter and mixed-character patterns are supported
    Given a masked field with letter patterns
    When the masked field renders
    And the user enters matching letters and digits
    Then the value matches each pattern position

  Scenario: Optional pattern positions do not consume required input
    Given a masked field with an optional leading position
    When the masked field renders
    And the user enters two digits
    Then the optional position is skipped and the required positions are complete

  Scenario: Each alphanumeric pattern character accepts one character
    Given a masked field with an alphanumeric pattern
    When the masked field renders
    And the user enters a four-character code
    Then all four characters are accepted and required

  Scenario: Alternative masks adapt to the entered value
    Given a masked field with digit and letter alternatives
    When the masked field renders
    And the user enters a four-character code
    Then the matching letter alternative is used

  Scenario: A complete alternative wins a tie over an incomplete one
    Given a masked field with "00-000||00/00" alternatives
    When the masked field renders
    And the user enters "12" in the masked field
    Then the masked field displays "12-" with raw value "12" and is invalid
    When the user enters "1234" in the masked field
    Then the masked field displays "12/34" with raw value "1234" and is valid
    When the application changes the mask to "00/00||00-000"
    Then the masked field displays "12/34" with raw value "1234" and is valid

  Scenario: Typing and deleting switches between alternatives of different lengths
    Given a masked field with "00-00||00/000" alternatives
    When the masked field renders
    And the user types "1234" in the masked field
    Then the masked field displays "12-34" with raw value "1234" and is valid
    When the user types "5" in the masked field
    Then the masked field displays "12/345" with raw value "12345" and is valid
    When the user presses "Backspace" in the masked field
    Then the masked field displays "12-34" with raw value "1234" and is valid

  Scenario: ZIP and ZIP+4 alternatives share a five-digit prefix
    Given a masked field with "00000||00000-0000" alternatives
    When the masked field renders
    And the user types "12345" in the masked field
    Then the masked field displays "12345" with raw value "12345" and is valid
    When the user types "6" in the masked field
    Then the masked field displays "12345-6" with raw value "123456" and is invalid
    When the user types "789" in the masked field
    Then the masked field displays "12345-6789" with raw value "123456789" and is valid
    When the user presses "Backspace" in the masked field
    And the user presses "Backspace" in the masked field
    And the user presses "Backspace" in the masked field
    And the user presses "Backspace" in the masked field
    Then the masked field displays "12345" with raw value "12345" and is valid

  Scenario: A resolver selects a mask for typing, editing, pasting, and assigned values
    Given a masked field with a dynamic card-number mask
    When the masked field renders
    And the application configures the dynamic card-number mask
    And the user types "341234567890123" in the masked field
    Then the masked field displays "3412 345678 90123" with raw value "341234567890123" and is valid
    When the user presses "Backspace" with selection 1 to 1
    Then the masked field displays "4123 4567 8901 23" with raw value "41234567890123" and is invalid
    And the masked field caret is at 0
    When the user enters "4111 1111 1111 1111" in the masked field
    Then the masked field displays "4111 1111 1111 1111" with raw value "4111111111111111" and is valid
    When the application sets the raw value to "371234567890123"
    Then the masked field displays "3712 345678 90123" with raw value "371234567890123" and is valid
    When the application removes the dynamic mask resolver
    Then the masked field displays "3712 3456 7890 123" with raw value "371234567890123" and is invalid

  Scenario: A selected mask remains consistent when it rejects characters used by the resolver
    Given a masked field with a resolver that selects a short mask for an x prefix
    When the masked field renders
    And the application configures the prefix mask resolver
    And the user enters "x12" in the masked field
    Then the masked field displays "1-2" with raw value "12" and is valid
    When the user blurs the masked field
    Then the masked field displays "1-2" with raw value "12" and is valid
    When the user enters "1234" in the masked field
    Then the masked field displays "12-34" with raw value "1234" and is valid
    When the application sets the raw value to "x12"
    Then the masked field displays "1-2" with raw value "12" and is valid

  Scenario: Dynamic masks expand before filtering input
    Given a masked field with a dynamically expanding mask
    When the masked field renders
    And the application configures the expanding mask resolver
    And the user types "12345678" in the masked field
    Then the masked field displays "1234-5678" with raw value "12345678" and is valid
    When the user enters "1234-5678" in the masked field
    Then the masked field displays "1234-5678" with raw value "12345678" and is valid

  Scenario: Formatted submission and reset follow a dynamic mask
    Given a form with a formatted masked field and an initial card number
    When the masked field renders
    And the application configures the dynamic card-number mask
    Then the masked field displays and submits "3712 345678 90123" with raw value "371234567890123"
    When the application sets the raw value to "4111111111111111"
    Then the masked field displays and submits "4111 1111 1111 1111" with raw value "4111111111111111"
    When the masked field form is reset
    Then the masked field displays and submits "3712 345678 90123" with raw value "371234567890123"

  Scenario: A new mask updates formatted submission even when the raw value is unchanged
    Given a formatted masked field with a prefix mask resolver
    When the masked field renders
    And the application configures the prefix mask resolver
    And the application sets the raw value to "12"
    And the user enters "x12" in the masked field
    Then the masked field displays and submits "1-2" with raw value "12"
    When the user enters "12" in the masked field
    Then the masked field displays and submits "12-" with raw value "12" and is invalid

  Scenario: A resolver must return a mask string
    Given a formatted masked field with a prefix mask resolver
    When the masked field renders
    Then a resolver that returns a non-string value fails

  Scenario: Alternatives select the most matching characters and reject nonmatching input
    Given a masked field with "00-00||LL/LL" alternatives
    When the masked field renders
    And the user enters "1a2bc" in the masked field
    Then the masked field displays "ab/c" with raw value "abc" and is invalid
    When the user enters "!!!" in the masked field
    Then the masked field displays "" with raw value "" and is valid

  Scenario: Formatted submission and reset follow the selected alternative
    Given a form with a formatted masked field and an initial alternative value
    When the masked field renders
    Then the masked field displays and submits "12/345" with raw value "12345"
    When the user enters "1234" in the masked field
    Then the masked field displays and submits "12-34" with raw value "1234"
    When the masked field form is reset
    Then the masked field displays and submits "12/345" with raw value "12345"

  Scenario: A literal that matches the pattern does not discard user input
    Given a masked field with a letter literal
    When the masked field renders
    And the user types "caat" in the masked field
    Then the masked field displays "caaat" with raw value "caat" and is valid
    When the user presses "Delete" with selection 2 to 2
    Then the masked field displays "caat" with raw value "cat" and is invalid
    When the application sets the raw value to "aaat"
    Then the masked field displays "aaaat" with raw value "aaat" and is valid

  Scenario: A formatted value with a matching literal can be pasted
    Given a masked field with a letter literal
    When the masked field renders
    And the user enters "caaat" in the masked field
    Then the masked field displays "caaat" with raw value "caat" and is valid

  Scenario: .NET-style pattern characters match their corresponding inputs
    Given a masked field with "09#L?Aa&C" alternatives
    When the masked field renders
    And the user enters "12-Ax3B!%" in the masked field
    Then the masked field displays "12-Ax3B!%" with raw value "12-Ax3B!%" and is valid

  Scenario: Optional letter, alphanumeric, character, and signed digit positions can be omitted
    Given a masked field with "L?AaC0#" alternatives
    When the masked field renders
    And the user enters "A21" in the masked field
    Then the masked field displays "A21" with raw value "A21" and is valid

  Scenario: Case conversion can be enabled and reset
    Given a masked field with ">LL|LL-<LL" alternatives
    When the masked field renders
    And the user enters "abCdEF" in the masked field
    Then the masked field displays "ABCd-ef" with raw value "ABCdef" and is valid

  Scenario: Case conversion does not carry into another alternative
    Given a masked field with ">00||LL" alternatives
    When the masked field renders
    And the user enters "ab" in the masked field
    Then the masked field displays "ab" with raw value "ab" and is valid

  Scenario: Escaped tokens and pipes are literals
    Given a masked field with escaped literals
    When the masked field renders
    And the user enters "1234" in the masked field
    Then the masked field displays "A12||34" with raw value "1234" and is valid

  Scenario: Repetition characters are literals
    Given a masked field with "00*{}" alternatives
    When the masked field renders
    And the user enters "12" in the masked field
    Then the masked field displays "12*{}" with raw value "12" and is valid

  Scenario: Spaces cannot explicitly skip digit positions
    Given a masked field with an optional leading position
    When the masked field renders
    And the application sets the raw value to " 12"
    Then the masked field displays "12" with raw value "12" and is valid
    When the application sets the raw value to ""
    And the user types " 12" in the masked field
    Then the masked field displays "12" with raw value "12" and is valid

  Scenario: Spaces and underscores are rejected by digit patterns
    Given a masked field with "00" alternatives
    When the masked field renders
    And the user enters " _12" in the masked field
    Then the masked field displays "12" with raw value "12" and is valid

  Scenario: Spaces and underscores are retained when accepted by character patterns
    Given a masked field with "C&" alternatives
    When the masked field renders
    And the user types " _" in the masked field
    Then the masked field displays " _" with raw value " _" and is valid
    When the application sets the raw value to "_ "
    Then the masked field displays "_ " with raw value "_ " and is valid

  Scenario: Inserting a Unicode character keeps the caret at the character boundary
    Given a masked field with "&&" alternatives
    When the masked field renders
    And the user enters "a" in the masked field
    And the user moves the masked caret to 0
    And the user types "😀" in the masked field
    Then the masked SSN is "😀a" with raw value "😀a" and caret 2

  Scenario: Deleting across a literal after a Unicode character removes the next character
    Given a masked field with "&-0" alternatives
    When the masked field renders
    And the user enters "😀1" in the masked field
    And the user presses "Delete" with selection 2 to 2
    Then the masked SSN is "😀-" with raw value "😀" and caret 3

  Scenario: Copying and pasting preserve masked selections
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the user copies a masked selection without writing to the system clipboard
    Then the copied selection includes its visible separators
    When the browser simulates pasting into the masked selection
    Then the pasted value updates the mask and forwards the paste input details

  Scenario: Cutting a selection removes its raw characters
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the browser simulates cutting a masked selection
    Then the cut updates the masked value and reports a cut input event

  Scenario: The native selection API edits the masked value
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the application replaces a selection using the field API
    Then the replacement updates the raw value, display, and selection

  Scenario: Native keyboard and spellcheck hints are forwarded
    Given a masked field with native input hints
    When the masked field renders
    Then the native input hints follow the host attributes and properties

  Scenario: Clearing updates the masked value, form, and validity
    Given a required clearable masked SSN field with a value
    When the masked field renders
    And the application observes masked field clear events
    And the user activates the masked field clear button
    Then the masked field is empty, focused, and invalid with input followed by clear
    When the application sets the raw value to "123456789"
    And the application makes the masked field read-only
    Then the masked field cannot be cleared and remains in form data
    When the application disables the masked field instead
    Then the masked field cannot be cleared and is excluded from form data
    When the application re-enables the masked field
    Then the masked value is submitted and the clear button is available

  Scenario: A field can be cleared programmatically without a clear button
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    And the application observes masked field clear events
    And the application clears the masked field
    Then the masked field is empty, focused, and valid with input followed by clear

  Scenario: Required and custom validity follow the masked value
    Given a required masked SSN field form
    When the masked field renders
    Then the empty required masked field reports a cancelable invalid event
    When the user enters an incomplete SSN
    Then the incomplete masked field reports its validation message
    When the user completes the SSN
    Then a custom masked field validation message can be reported and cleared

  Scenario: An incomplete mask displays an error after the field loses focus
    Given a required masked SSN field form
    When the masked field renders
    And the user enters an incomplete SSN
    And the user leaves the masked field
    Then the masked field shows the incomplete value error
    When the application sets and clears a custom masked field error
    Then the masked field shows the incomplete value error
    When the application toggles a manual masked field error
    Then the masked field shows the incomplete value error
    When the user completes the SSN
    And the user leaves the masked field
    Then the masked field no longer shows an error

  Scenario: A read-only masked field displays a forced error
    Given a read-only masked field with a forced error
    When the masked field renders
    Then the read-only masked field presents and clears its forced error

  Scenario: Manual error changes preserve a masked field's custom validity
    Given a masked SSN field form
    When the masked field renders
    Then changing a manual masked field error preserves custom validity

  Scenario: Custom validity works before connection
    Given a masked SSN field form
    When the masked field renders
    Then a new masked field retains and clears custom validity before and after connection

  Scenario: Autofill synchronizes a masked field without an input event
    Given a required masked SSN field form
    When the masked field renders
    And the browser autofills the masked input without an input event
    Then the masked field displays "123-45-6789" with raw value "123456789" and is valid
    When the browser clears the masked input's autofill state and value
    Then the masked field displays "" with raw value "" and is invalid

  Scenario: Selection, focus, blur, and click delegate to the native input
    Given a masked SSN field form
    When the masked field renders
    And the user enters an SSN
    Then masked field focus, selection, and click APIs operate on the input

  Scenario: Editing and committing a masked value forwards native event details
    Given a masked SSN field form
    When the masked field renders
    And the application observes masked field editing events
    And the user types and commits a masked character
    Then the masked field reports beforeinput, input, and change with form values

  Scenario: A noncancelable beforeinput remains noncancelable
    Given a masked SSN field form
    When the masked field renders
    Then a noncancelable masked field beforeinput is forwarded without cancellation

  Scenario: A field without a mask accepts ordinary text
    Given a field without a mask
    When the masked field renders
    And the user types "abc123" in the masked field
    Then the masked field displays "abc123" with raw value "abc123" and is valid

  Scenario: Enter validates a masked field before submitting
    Given a required masked field with a native implicit submitter
    When the masked field implicit submission form renders
    Then Enter reports the invalid masked field and submits when valid
