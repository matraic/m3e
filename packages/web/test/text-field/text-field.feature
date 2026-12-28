Feature: Text field
  Text fields provide a convenient text input that integrates with forms.

  Scenario: Field action labels resolve independently by component
    Given French text, masked, number, and textarea fields
    When the localized fields render
    Then the "m3e-text-field" action "Clear" uses language "en"
    When French field translations are registered
    Then the "m3e-text-field" action "Effacer texte" uses language "fr"
    And the "m3e-masked-field" action "Effacer masque" uses language "fr"
    And the "m3e-number-field" action "Augmenter" uses language "fr"
    And the "m3e-textarea" action "Effacer zone" uses language "fr"
    When the text field clear label is overridden
    Then the "m3e-text-field" action "Erase" has no explicit language
    When the text field clear label override is removed
    Then the "m3e-text-field" action "Effacer texte" uses language "fr"

  Rule: Text fields participate in native constraint validation

    Scenario: A required field is invalid from its first render
      Given a form with a required text field
      When the text field renders
      Then form validation fails and the text field receives a cancelable invalid event

    Scenario: Updating the required state updates form validity
      Given a form with an optional text field
      When the text field renders
      And the application makes the text field required
      Then form validation fails and the text field receives a cancelable invalid event

    Scenario: A newly connected text field can be focused immediately
      Given a form with an optional text field
      When the text field renders
      Then a newly connected text field focuses its native control immediately

    Scenario: Custom validity can be set before the text field renders
      Given a form with an optional text field
      When the text field renders
      Then text field custom validity works before connection and can be cleared

    Scenario: Text field validity reflects pending property changes
      Given a form with an optional text field
      When the text field renders
      Then text field validity immediately reflects required, value, pattern, and readonly changes

    Scenario: Reporting validity before the text field renders focuses its input
      Given a form with an optional text field
      When the text field renders
      Then reporting a new required text field's validity focuses its native control

    Scenario: Submitting an invalid form focuses the text field input
      Given a form with a required text field and a submit button
      When the text field renders
      And the application observes text field form submission
      And the user submits the text field form
      Then the text field input is focused and the form is not submitted
      When the user enters a valid name
      And the user submits the text field form
      Then the form is submitted with the text field value

    Scenario: Reporting validity focuses the invalid text field input
      Given a form with a required text field and a submit button
      When the text field renders
      And the application reports the form validity
      Then the text field input is focused
      When the application reports the text field validity
      Then the text field input is focused

    Scenario: Canceling the invalid event prevents validation focus
      Given a form with a required text field and a submit button
      When the text field renders
      And the application cancels the text field invalid event
      And the application observes text field form submission
      And the user submits the text field form
      Then the submit button remains focused and the form is not submitted

    Scenario: A disabled required field does not invalidate its form
      Given a form with a disabled required text field
      When the text field renders
      Then form validation passes without an invalid event

    Scenario: Prefix and suffix content are forwarded
      Given a text field with prefix and suffix content
      When the text field renders
      Then the text field forwards its prefix and suffix

    Scenario: Autocomplete is only set when explicitly configured
      Given text fields with form-level and explicit autocomplete settings
      When the text field renders
      Then the native autocomplete hints are preserved

    Scenario: Autofill synchronizes a text field without an input event
      Given a required text field in a form
      When the text field renders
      And the browser autofills the text field input without an input event
      Then the text field value, form data, validity and label reflect the autofilled value
      When the browser clears the text field input's autofill state and value
      Then the text field value, form data, validity and label reflect the empty value

  Rule: Clearable text fields offer a clear action

    Scenario: Clearing updates the value, form and validation
      Given a required clearable text field with a value
      When the text field renders
      And the application observes text field clear events
      And the user activates the text field clear button
      Then the text field is empty and focused
      And the clear action reports the updated value and invalid form state
      And the text field clear button is hidden

    Scenario: The clear button appears only when enabled and populated
      Given an empty clearable text field
      When the text field renders
      Then the text field clear button is hidden
      When the user enters text into the text field
      Then the text field clear button is visible
      When the application makes the text field read-only
      Then the text field clear button is hidden
      And clearing the text field programmatically leaves its value unchanged
      When the application makes the text field disabled instead
      Then the text field clear button is hidden
      And clearing the text field programmatically leaves its value unchanged

    Scenario: A field without clearable has no clear button
      Given a text field with a value and no clearable attribute
      When the text field renders
      Then the text field clear button is hidden

    Scenario: A custom clear icon and suffix can coexist
      Given a clearable text field with a custom icon and suffix
      When the text field renders
      Then the custom clear icon and suffix are displayed

  Rule: Password fields can offer a visibility action

    Scenario: A password can be shown and hidden without changing its value
      Given a password field with a visibility action and custom icons
      When the text field renders
      Then the password is masked and the show action is available
      When the user selects part of the password
      And the user activates the password visibility action
      Then the password is visible and the hide action is available
      And the password selection and form value are unchanged
      When the user activates the password visibility action
      Then the password is masked and the show action is available
      And the password selection and form value are unchanged

    Scenario: Password visibility is opt-in and resets when unavailable
      Given a password field without a visibility action
      When the text field renders
      Then no password visibility action is available
      When the application enables the password visibility action
      And the user activates the password visibility action
      Then the password is visible and the hide action is available
      When the application disables the password visibility action
      Then no password visibility action is available
      And the password is masked
      When the application enables the password visibility action
      And the user activates the password visibility action
      And the application disables the text field
      Then no password visibility action is available
      And the password is masked
      When the application re-enables the text field
      Then the password is masked and the show action is available
      When the application changes the text field type to text
      Then no password visibility action is available

    Scenario: A read-only password can be shown using the keyboard
      Given a read-only password field with a visibility action
      When the text field renders
      And the user activates the password visibility action with the keyboard
      Then the password is visible and the hide action is available
      And the password visibility action retains focus

  Rule: Text fields forward native input options

    Scenario: Input options retain browser defaults when omitted
      Given a text field without native input options
      When the text field renders
      Then the native input options are omitted

    Scenario: Input options follow host attributes and properties
      Given a text field with native input options
      When the text field renders
      Then the native input has the configured options
      When the application changes the native input options
      Then the native input has the updated options
      When the application removes the native input options
      Then the native input options are omitted

  Rule: Text fields can hide the character counter

    Scenario: The counter can be hidden and restored without hiding the hint
      Given a text field with a maximum length and hint
      When the text field renders
      Then the text field shows its character counter and hint
      When the application hides the character counter
      Then the text field hides its character counter but retains its hint and maximum length
      When the application restores the character counter
      Then the text field shows its character counter and hint

    Scenario: A hidden counter does not create an empty hint
      Given a text field with a hidden character counter and no hint
      When the text field renders
      Then the text field has no hint content

    Scenario: The counter reflects the effective native maximum length
      Given a text field with a maximum length and hint
      When the text field renders
      Then the text field counter follows native maximum length parsing

  Rule: Text fields support native selection APIs

    Scenario: Selection methods and properties control the input and report selection events
      Given a text field with selectable text
      When the text field renders
      Then selection methods and properties control the selected range
      And the text field forwards selection events

    Scenario: Replacing text synchronizes the input, field, form and validity
      Given a form with a text field constrained to five uppercase letters
      When the text field renders
      Then replacing selected and specified ranges synchronizes the field

    Scenario: Selection uses the latest value and input type before an update
      Given a text field with selectable text
      When the text field renders
      Then selection APIs work before rendering and respect pending changes

    Scenario: Unsupported input types retain native selection restrictions
      Given a text field with selectable text
      When the text field renders
      Then selection ranges are unavailable when the type changes to email

  Rule: Text fields support inherited appearance properties

    Scenario: Disabled colors can be customized
      Given a disabled text field with customized colors
      When the text field renders
      Then the disabled field uses the customized colors

    Scenario: The clear icon colors can be customized for interaction states
      Given a clearable text field with customized icon colors
      When the text field renders
      Then the clear icon uses its default color
      When the clear button receives focus
      Then the clear icon uses its focus color
      When the user hovers over the clear button
      Then the clear icon uses its hover color
      When the user presses the clear button
      Then the clear icon uses its pressed color

  Rule: Text fields integrate with their associated forms

    Scenario: Enter activates the default submit button and honors validation
      Given a form with a required text field and a submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the text field submit button was activated
      And the text field input is focused and the form is not submitted
      When the user enters a valid name
      And the user presses Enter in the text field
      Then the form is submitted with the text field value
      And the native text field submitter and its value are reported
      And the submit button click is synthetic and deferred

    Scenario: Enter activates an M3E submit button
      Given a text field form with an M3E submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the text field submit button was activated
      And the M3E text field submitter and its value are reported

    Scenario: A submit button can opt out of validation
      Given a required text field form with a submit button that skips validation
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the native text field submitter and its value are reported

    Scenario: A form can opt out of validation
      Given a required text field form that skips validation
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the native text field submitter and its value are reported

    Scenario: Enter activates an image submit button
      Given a text field form with an image submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the image text field submitter is reported

    Scenario: A disabled default submit button prevents implicit submission
      Given a text field form with a disabled default submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then no text field submit button was activated and the form is not submitted

    Scenario: A disabled M3E default submit button prevents implicit submission
      Given a text field form with a disabled M3E default submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then no text field submit button was activated and the form is not submitted

    Scenario: Canceling Enter prevents implicit submission
      Given a form with a required text field and a submit button
      When the text field renders
      And the application observes text field form submission
      And the application cancels Enter on the text field form
      And the user presses Enter in the text field
      Then no text field submit button was activated and the form is not submitted

    Scenario Outline: Canceling a submit button click prevents submission
      Given a text field form with a "<button>" submit button
      When the text field renders
      And the application observes text field form submission
      And the application cancels the text field submit button click
      And the user presses Enter in the text field
      Then the text field submit button was activated
      And the text field form is not submitted

      Examples:
        | button |
        | native |
        | M3E    |

    Scenario Outline: Modifier keys do not trigger implicit submission
      Given a form with a required text field and a submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses "<modifier>" Enter in the text field
      Then no text field submit button was activated and the form is not submitted

      Examples:
        | modifier |
        | Control  |
        | Alt      |
        | Meta     |

    Scenario: Enter submits a form with one text field and no submit button
      Given a text field form without a submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the form is submitted without a submitter

    Scenario Outline: Multiple text inputs prevent implicit submission without a submit button
      Given a text field form without a submit button and another "<control>" input
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the text field form is not submitted

      Examples:
        | control |
        | native  |
        | custom  |

    Scenario: Enter uses an externally associated submit button
      Given a text field form with an external submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the native text field submitter and its value are reported

    Scenario: Enter uses an externally associated image submit button
      Given a text field form with an external image submit button
      When the text field renders
      And the application observes text field form submission
      And the user presses Enter in the text field
      Then the image text field submitter is reported

    Scenario: An externally associated text field submits and resets with its form
      Given a text field associated with an external form
      When the text field renders
      And the user replaces the text field value
      Then the field and form contain the edited value
      When the application observes text field form submission
      And the user presses Enter in the text field
      Then the native text field submitter and its value are reported
      And the text field form was submitted with the edited value
      When the form is reset
      Then the field and form contain the initial value

    Scenario: User edits and form reset synchronize the field and submitted value
      Given a form with a text field containing an initial value
      When the text field renders
      And the user replaces the text field value
      Then the field and form contain the edited value
      When the form is reset
      Then the field and form contain the initial value

    Scenario: Reset restores the initial value after a text field reconnects
      Given a form with a text field containing an initial value
      When the text field renders
      And the user replaces the text field value
      And the text field reconnects to its form
      When the form is reset
      Then the field and form contain the initial value

    Scenario: A disabled fieldset excludes the text field from form data and validation
      Given a required text field in a disabled fieldset
      When the text field renders
      Then the disabled field is excluded from submission and validation
      When the fieldset is enabled
      Then the field participates in submission and validation

    Scenario: A read-only field remains in form data without requiring a value
      Given a form with a read-only required text field
      When the text field renders
      Then the read-only field is submitted and does not invalidate the form

  Rule: Text fields apply input constraints and validation

    Scenario: Length and pattern constraints respond to user edits
      Given a text field with length and pattern constraints
      When the text field renders
      And the user enters an incomplete code
      Then the text field reports an invalid code
      When the user enters a valid code beyond the maximum length
      Then the text field limits and accepts the code

    Scenario: Email input uses native type validation
      Given a required email text field
      When the text field renders
      And the user enters an invalid email address
      Then the text field reports a type mismatch
      When the user enters a valid email address
      Then the text field is valid

    Scenario: Custom validity can be reported and cleared
      Given a text field with selectable text
      When the text field renders
      And the application sets a custom validity message
      Then reporting validity dispatches an invalid event with the custom message
      When the application clears the custom validity message
      Then the text field is valid

    Scenario: A manual error can be applied and cleared
      Given a text field with a manual error message
      When the text field renders
      And the application enables the manual error
      Then the field reports the manual error message
      When the application clears the manual error
      Then the text field is valid

    Scenario: A read-only text field displays a forced error
      Given a read-only text field with a forced error
      When the text field renders
      Then the read-only text field presents and clears its forced error

    Scenario: Invalid text input types fall back to text
      Given a text field with an unsupported type
      When the text field renders
      Then the text field uses the text input type
      When the application sets another unsupported type
      Then the text field uses the text input type

  Rule: Text fields expose accessible and configurable presentation

    Scenario: Width settings size the text field and its form field together
      Given a text field in a 400 pixel wide container
      When the text field renders
      Then the text field and form field are 270 pixels wide
      When the application sets the form field width to "320px"
      Then the text field and form field are 320 pixels wide
      When the application sets the form field width to "100%"
      Then the text field and form field are 400 pixels wide
      When the application sets the text field display to "block"
      Then the text field and form field are 400 pixels wide
      When the application sets the text field width to "200px"
      Then the text field and form field are 200 pixels wide
      When the application sets the text field display to "grid"
      Then the text field and form field are 200 pixels wide
      When the application limits the text field width to "150px"
      Then the text field and form field are 150 pixels wide

    Scenario Outline: An automatic label hides the placeholder until it floats
      Given a "<variant>" text field with a label and placeholder
      When the text field renders
      Then the text field placeholder is hidden
      When the user focuses the text field input
      Then the text field placeholder is visible
      When the user leaves the text field input
      Then the text field placeholder is hidden
      When the user enters a valid name
      And the user leaves the text field input
      Then the text field placeholder is visible

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario: An always-floating label shows the placeholder
      Given a text field with an always-floating label and placeholder
      When the text field renders
      Then the text field placeholder is visible
      When the application changes the text field to an automatic label
      Then the text field placeholder is hidden

    Scenario: A field without a label shows its placeholder
      Given a text field with a placeholder and no label
      When the text field renders
      Then the text field placeholder is visible
      When the application adds a text field label
      Then the text field placeholder is hidden
      When the application removes the text field label
      Then the text field placeholder is visible

    Scenario: A visually hidden text field label remains accessible
      Given a text field with a hidden label and placeholder
      When the text field renders
      Then the text field hidden label is accessible
      And the text field placeholder is visible
      When the application shows the text field label
      Then the text field placeholder is hidden
      And the text field label is visible

    Scenario: Label and hint describe the native input
      Given a text field with a label and hint
      When the text field renders
      Then the input has the accessible label and hint
      When the application changes the label and hint
      Then the input has the updated accessible label and hint

    Scenario: Appearance and text affixes follow field configuration
      Given a text field with a filled appearance and text affixes
      When the text field renders
      Then the form field presents the configured appearance and text
      When the application changes the appearance and text affixes
      Then the form field presents the updated appearance and text

    Scenario: The character counter updates as the user types
      Given a text field with a maximum length and hint
      When the text field renders
      And the user enters more characters than the maximum
      Then the input and character counter reflect the maximum length

  Rule: Text fields forward input interactions

    Scenario: Editing and committing text reports native input details
      Given a form with an empty text field
      When the text field renders
      And the application observes text editing events
      And the user types and commits a character
      Then the field reports editing events with the updated form value

    Scenario: Canceling beforeinput prevents a user edit
      Given a form with an empty text field
      When the text field renders
      And the application cancels beforeinput
      And the user types a character
      Then the field remains empty without an input event

    Scenario: A noncancelable beforeinput remains noncancelable
      Given a form with an empty text field
      When the text field renders
      Then a noncancelable text field beforeinput is forwarded without cancellation

    Scenario: A field can be cleared programmatically without a clear button
      Given a form with a text field containing an initial value
      When the text field renders
      And the application observes text field clear events
      And the application clears the text field
      Then the text field is empty and focused
      And the clear action reports the updated value and valid form state

    Scenario: Focus, blur and click delegate to the native input
      Given a text field with selectable text
      When the text field renders
      Then focus, blur and click operate on the input

  Rule: Text field implicit submission validates forms

    Scenario Outline: Enter validates before submitting the text field
      Given a required text field with a "<submitter>" implicit submitter
      When the text field implicit submission form renders
      Then Enter reports the invalid text field and submits when valid

      Examples:
        | submitter |
        | native    |
        | m3e       |
        | none      |

    Scenario Outline: Validation overrides allow an invalid text field to submit
      Given a required text field with a "<submitter>" implicit submitter
      When the text field implicit submission form renders
      Then Enter submits the invalid text field without validation

      Examples:
        | submitter         |
        | form-novalidate   |
        | button-novalidate |
        | m3e-novalidate    |
        | none-novalidate   |

    Scenario Outline: Enter validates other controls from the text field
      Given a required text field with a "<submitter>" implicit submitter
      When the text field implicit submission form renders
      Then another invalid control prevents text field submission

      Examples:
        | submitter |
        | native    |
        | none      |

    Scenario: Text field submission respects cancellation and modifiers
      Given a required text field with a "native" implicit submitter
      When the text field implicit submission form renders
      Then canceled and modified Enter and disabled or canceled buttons do not submit the text field form

    Scenario: A custom validity error prevents text field submission
      Given a required text field with a "native" implicit submitter
      When the text field implicit submission form renders
      Then custom validity prevents text field submission until cleared

    Scenario Outline: Text field Enter uses an externally associated submitter
      Given a required text field with an external "<submitter>" implicit submitter
      When the text field implicit submission form renders
      Then Enter submits the text field form using the external submitter

      Examples:
        | submitter |
        | native    |
        | image     |
