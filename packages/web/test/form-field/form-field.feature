Feature: Form field
  Form fields present controls with labels, contextual help, and validation feedback.

  Scenario: Validation feedback preserves the language of translated and application messages

    Given a French form field with a required date input
    Then form field validation feedback is "This field is required." in language "en"
    When French form field validation messages are registered
    Then form field validation feedback is "Champ obligatoire." in language "fr"
    When the form field control receives a custom validation message
    Then form field validation feedback is "Erreur personnalisée" without an explicit language
    When the form field control custom validation message is cleared
    Then form field validation feedback is "Champ obligatoire." in language "fr"

  Rule: Form fields label and focus their controls

    Scenario Outline: Text adornment spacing is optional and follows writing direction
      Given an "<direction>" form field with text adornments and a "<control>"
      When the form field renders
      Then its text adornments have no spacing by default
      When the application sets the text adornment spacing
      Then the configured spacing appears on the control side of each adornment
      When the application removes the text adornments
      Then its text adornments have no spacing
      When the application restores the text adornments
      Then the configured spacing appears on the control side of each adornment

      Examples:
        | direction | control  |
        | ltr       | input    |
        | rtl       | input    |
        | ltr       | textarea |
        | rtl       | textarea |
        | ltr       | select   |
        | rtl       | select   |

    Scenario Outline: Select text adornments surround the control
      Given an "<direction>" form field with text adornments and a "select"
      When the form field renders
      Then the select text adornments are visible in reading order

      Examples:
        | direction |
        | ltr       |
        | rtl       |

    Scenario: Clicking the field focuses its labelled control
      Given a form field labelled "Email address"
      When the form field renders
      Then the form field control is accessible as "Email address"
      When the user clicks the form field
      Then the form field control is focused

    Scenario Outline: Clicking the field does not activate an inert or hidden control
      Given a form field with a <control> that is <state> on its <placement>
      When the form field renders
      And the application observes form field control activation
      And the user presses the form field
      Then the form field is not pressed
      When the user releases the form field
      Then the form field has not activated its control
      When the application makes the form field control available
      And the user presses the form field
      Then the form field is pressed
      When the user releases the form field
      Then the form field has activated its control once

      Examples:
        | control | state     | placement |
        | input   | inert     | control   |
        | input   | inert     | container |
        | input   | hidden    | container |
        | input   | invisible | container |
        | select  | inert     | container |
        | select  | hidden    | container |

    Scenario Outline: A hidden label remains accessible without hiding the placeholder or affix
      Given an "<variant>" form field with a hidden label and a <placement> control
      When the form field renders
      Then the form field control is accessible as "Name"
      And the form field label is visually hidden
      And the form field placeholder is visible
      And the form field prefix text is visible
      When the user focuses the form field control
      Then the form field label is visually hidden
      When the user leaves the form field control
      When the application shows the form field label
      Then the form field label is visually shown
      And the form field placeholder is hidden
      When the application hides the form field label
      Then the form field label is visually hidden
      And the form field control is accessible as "Name"
      And the form field placeholder is visible

      Examples:
        | variant  | placement |
        | outlined | direct    |
        | filled   | nested    |

    Scenario: The form field supports both appearance variants
      Given outlined and filled form fields
      When the form field renders
      Then the form fields have their configured variants

    Scenario Outline: Expressive and baseline appearances can be switched
      Given an "<variant>" form field with a label and hint
      When the form field renders
      Then the field uses the expressive appearance
      When the user focuses the form field control
      Then the expressive field shows its focus indicator and an internal label
      When the application selects the baseline appearance
      Then the field uses the baseline appearance
      When the application selects the expressive appearance
      Then the expressive field shows its focus indicator and an internal label

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario Outline: Supporting text follows the appearance and retains typography overrides
      Given an "<variant>" form field with a label and hint
      When the form field renders
      Then expressive supporting text uses the specified typography and inset
      When the application customizes supporting text typography
      Then the supporting text uses the configured typography
      When the application selects the baseline appearance
      Then the supporting text uses the configured typography
      When the application clears the supporting text typography
      Then baseline supporting text retains its typography and inset
      When the application selects the expressive appearance
      Then expressive supporting text uses the specified typography and inset

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario Outline: Floating labels follow the appearance and retain typography overrides
      Given an "<variant>" form field with a label and hint
      When the form field renders
      Then the unfloated label retains its typography
      When the user focuses the form field control
      Then the expressive floating label uses the specified typography
      When the application customizes floating label typography
      Then the floating label uses the configured typography
      When the application selects the baseline appearance
      Then the floating label uses the configured typography
      When the application clears the floating label typography
      Then the baseline floating label retains its typography
      When the application selects the expressive appearance
      Then the expressive floating label uses the specified typography
      When the user leaves the form field control
      Then the unfloated label retains its typography
      When the application always floats the form field label
      Then the expressive floating label uses the specified typography

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario Outline: A larger root font size grows the field without label overlap
      Given an "<variant>" form field with the <appearance> appearance and a larger root font size
      When the form field renders
      Then the field grows with the text and the label does not overlap the value

      Examples:
        | variant  | appearance |
        | outlined | expressive |
        | outlined | baseline   |
        | filled   | expressive |
        | filled   | baseline   |

    Scenario Outline: Disabled supporting text follows disabled colors in both appearances
      Given an "<variant>" form field with a label and hint
      When the form field renders
      And the application customizes the supporting text color
      And the application disables the form field control
      Then the supporting text uses the disabled color
      When the application customizes the disabled color
      Then the supporting text uses the configured disabled color
      When the application selects the baseline appearance
      Then the supporting text uses the configured disabled color
      When the application enables the form field control
      Then the supporting text uses its configured color

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario: A disabled ready-made field dims its hint and character counter
      Given a disabled text field with supporting text and a counter
      When the form field renders
      Then the text field hint and counter use the disabled color

    Scenario Outline: Expressive fields show error and disabled states
      Given an "<variant>" form field with a label and hint
      When the form field renders
      And the application marks the form field invalid
      Then the expressive field shows its error colors
      When the application disables the form field control
      Then the expressive field shows its disabled state

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario: Filled error labels and icons use colors suited to the error container
      Given a themed "filled" form field with error icons
      When the form field renders
      Then the filled error label and icons use the error container foreground
      And the error action icon keeps its color during interaction
      When the application customizes the field error and action icon colors
      Then the filled error uses the configured colors

    Scenario: Outlined error labels and icons use the error foreground
      Given a themed "outlined" form field with error icons
      When the form field renders
      Then the outlined error label and icons use the error foreground

    Scenario Outline: Expressive state colors can be customized
      Given an "<variant>" form field with a label and hint
      When the form field renders
      And the application customizes the expressive state colors
      And the user focuses the form field control
      Then the expressive field uses the configured focus state layer
      When the application marks the form field invalid
      Then the expressive field uses the configured focus state layer
      When the user leaves the form field control
      And the user hovers the form field
      Then the expressive field uses the configured hover state layer
      When the application customizes the invalid state layer color
      Then the expressive field uses the configured invalid hover state layer
      When the user focuses the form field control
      Then the expressive field uses the configured invalid focus state layer

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario: A filled error container color can be customized
      Given a themed "filled" form field with error icons
      When the form field renders
      And the application customizes the filled error container color
      Then the filled field uses the configured error container color

    Scenario: A composed filled field colors its error action icon
      Given a themed filled text field with an error and clear action
      When the form field renders
      Then the composed field error action uses the error container foreground
      When the application customizes the composed field error container color
      Then the filled field uses the configured error container color

    Scenario Outline: A select colors its error arrow
      Given a themed "<variant>" select field with an error
      When the form field renders
      Then the select arrow uses the appropriate error foreground

      Examples:
        | variant  |
        | filled   |
        | outlined |

    Scenario Outline: Composed fields forward their appearance
      Given a composed "<element>" with the default appearance
      When the form field renders
      Then the composed field forwards the default expressive appearance
      When the application selects the baseline appearance on the composed field
      Then the composed field uses the baseline appearance
      When the application selects the expressive appearance on the composed field
      Then the composed field uses the expressive appearance
      When the application removes the composed field appearance
      Then the composed field forwards the default expressive appearance

      Examples:
        | element          |
        | m3e-text-field   |
        | m3e-textarea     |
        | m3e-date-field   |
        | m3e-number-field |
        | m3e-masked-field |
        | m3e-combobox     |
        | m3e-dropdown     |

    Scenario: A paginator forwards its page size field appearance
      Given a paginator with the baseline page size appearance
      When the form field renders
      Then the composed field uses the baseline appearance
      When the application selects the expressive page size appearance
      Then the composed field uses the expressive appearance

    Scenario: An automatic label floats for focus or a value
      Given a form field labelled "Name"
      When the form field renders
      Then the form field label is not floating
      When the user focuses the form field control
      Then the form field label is floating
      When the user leaves the form field control
      Then the form field label is not floating
      When the user enters "Ada" in the form field control
      Then the form field label is floating

    Scenario: Returning to automatic label behavior reflects changes made while always floating
      Given a form field labelled "Name"
      When the form field renders
      And the application makes the form field label always float
      And the application sets the form field control value to "Ada"
      And the application makes the form field label automatic
      Then the form field label is floating
      When the application makes the form field label always float
      And the application sets the form field control value to ""
      And the application makes the form field label automatic
      Then the form field label is not floating

    Scenario: A secret placeholder keeps an otherwise empty control label floating
      Given a form field with a secret-wrapped empty input and placeholder
      When the form field renders
      Then the form field label is floating
      When the application reveals the form field secret
      Then the form field label is not floating
      When the application conceals the form field secret
      Then the form field label is floating
      When the application empties the form field secret placeholder
      Then the form field label is not floating
      When the application changes the form field secret placeholder text to "   "
      Then the form field label is not floating
      When the application changes the form field secret placeholder text to "Hidden"
      Then the form field label is floating
      When the application changes the form field secret placeholder text to "  "
      Then the form field label is not floating
      When the application sets the form field control value to "Ada"
      Then the form field label is floating
      When the application sets the form field control value to ""
      Then the form field label is not floating
      When the application removes the form field secret placeholder
      Then the form field label is not floating
      When the application adds the form field secret placeholder
      Then the form field label is floating
      When the application reassigns the form field secret placeholder
      Then the form field label is not floating
      When the application sets the form field control value to "Ada"
      Then the form field label is floating

    Scenario: A form field follows a control moved into or out of a secret
      Given a form field labelled "Name"
      When the form field renders
      Then the form field label is not floating
      When the application wraps the form field control in a secret with a placeholder
      Then the form field label is floating
      When the application unwraps the form field control from the secret
      Then the form field label is not floating

    Scenario Outline: Autofill updates the label without an input event
      Given a form field with a labelled "<control>" for autofill
      When the form field renders
      And the application observes form field autofill events
      Then the form field label is not floating
      When the browser autofills the form field control without an input event
      Then the form field label is floating
      And the form field does not expose its internal autofill event
      When the browser clears the form field control's autofill state and value
      Then the form field label is not floating
      And the form field does not expose its internal autofill event

      Examples:
        | control  |
        | input    |
        | textarea |

    Scenario Outline: An external autofill monitor observes a form field control
      Given a form field with a labelled "<control>" for autofill
      And an external autofill monitor for the form field control
      When the form field renders
      And the application observes form field autofill events
      And the application observes the external autofill monitor
      When the browser autofills the form field control without an input event
      Then the external autofill monitor reports "true"
      And the form field label is floating
      And the form field does not expose its internal autofill event
      When the browser clears the form field control's autofill state and value
      Then the external autofill monitor reports "true,false"
      And the form field label is not floating
      And the form field does not expose its internal autofill event

      Examples:
        | control  |
        | input    |
        | textarea |

    Scenario Outline: A placeholder is hidden until its label floats
      Given a form field with a labelled "<control>" placeholder in "<placement>"
      When the form field renders
      Then the form field placeholder is hidden
      When the user focuses the form field control
      Then the form field placeholder is visible
      When the user leaves the form field control
      Then the form field placeholder is hidden

      Examples:
        | control  | placement |
        | input    | direct    |
        | textarea | direct    |
        | input    | nested    |

    Scenario: An always-floating label stays floated after focus
      Given a form field labelled "Name" with an always-floating label
      When the form field renders
      Then the form field label uses the floating font size
      When the user focuses the form field control
      And the user leaves the form field control
      Then the form field label retains its floating font size

    Scenario: Updating a label updates its accessible name and outlined notch
      Given a form field labelled "Name" with an always-floating label
      When the form field renders
      And the application selects the baseline appearance
      Then the outline notch matches the label "Name"
      When the application changes the form field label to "Full legal name"
      Then the form field control is accessible as "Full legal name"
      And the outline notch matches the label "Full legal name" and is wider
      When the application removes the form field label
      Then the outline notch label is empty
      And the outline notch is hidden

    Scenario: Changing variants preserves the current label in the outline notch
      Given a form field labelled "Name" with an always-floating label
      When the form field renders
      And the application selects the baseline appearance
      Then the outline notch matches the label "Name"
      When the application changes the form field variant to "filled"
      And the application changes the form field label to "Full legal name"
      And the application changes the form field variant to "outlined"
      Then the outline notch matches the label "Full legal name" and is wider

    Scenario: A disabled control cannot be focused by clicking the field
      Given a disabled form field control
      When the form field renders
      Then the form field control is disabled
      When the user clicks the form field
      Then the form field control is not focused

    Scenario: A read-only control can be focused but not edited
      Given a read-only form field control with value "Original"
      When the form field renders
      Then the form field control is enabled and read-only
      When the user focuses the form field control
      And the user types " changed" in the form field control
      Then the form field control is focused
      And the form field control value is "Original"

    Scenario: Changing disabled state updates the field and focus behavior
      Given a form field labelled "Name"
      When the form field renders
      And the application disables the form field control
      Then the form field control is disabled
      And the form field is marked disabled
      When the user clicks the form field
      Then the form field control is not focused
      When the application enables the form field control
      Then the form field is not marked disabled
      When the user clicks the form field
      Then the form field control is focused

    Scenario: Changing read-only state updates the field and editability
      Given a form field labelled "Name"
      When the form field renders
      And the application makes the form field control read-only
      Then the form field is marked read-only
      When the user focuses the form field control
      And the user types "Ada" in the form field control
      Then the form field control value is ""
      When the application makes the form field control editable
      Then the form field is not marked read-only
      When the user types "Ada" in the form field control
      Then the form field control value is "Ada"

    Scenario: An interactive suffix keeps its own focus and action
      Given a form field with an interactive suffix
      When the form field renders
      And the user activates the form field suffix
      Then the form field suffix is focused
      And the form field suffix action is invoked once

    Scenario Outline: Textarea adornments align with the first line as the control resizes
      Given an "<variant>" form field with a <placement> textarea and adornments in <direction> at density <density>
      When the form field renders
      Then the form field adornments align with the first textarea line
      When the form field textarea grows
      Then the form field adornments align with the first textarea line
      When the form field textarea is replaced with an input
      Then the form field adornments are centered on the input

      Examples:
        | variant  | placement | direction | density |
        | outlined | direct    | ltr       | 0       |
        | filled   | direct    | rtl       | -3      |
        | outlined | nested    | rtl       | -3      |
        | filled   | nested    | ltr       | 0       |

    Scenario: Textarea adornments remain aligned when local direction changes
      Given an "outlined" form field with a direct textarea and adornments in ltr at density 0
      When the form field renders
      Then the form field adornments align with the first textarea line
      When the form field direction changes to "rtl"
      Then the form field adornments align with the first textarea line
      When the form field direction changes to "ltr"
      Then the form field adornments align with the first textarea line

    Scenario Outline: Outlined native textareas use density-aware vertical spacing
      Given an "outlined" form field with a direct textarea and adornments in ltr at density <density>
      When the form field renders
      And the application selects the baseline appearance
      Then the native textarea has <spacing> pixels of vertical spacing
      When the form field textarea grows
      Then the native textarea has <spacing> pixels of vertical spacing

      Examples:
        | density | spacing |
        | 0       | 16      |
        | -3      | 10      |

    Scenario Outline: Textarea suffix spacing is shared by the form field
      Given an "<variant>" form field with a <placement> textarea and adornments in <direction> at density <density>
      When the form field renders
      And the application selects the baseline appearance
      Then the form field suffix has a trailing inset of <inset> pixels
      When the form field textarea is replaced with an input
      Then the form field suffix has a trailing inset of 8 pixels

      Examples:
        | variant  | placement | direction | density | inset |
        | outlined | direct    | ltr       | 0       | 16    |
        | filled   | direct    | rtl       | -3      | 22    |
        | outlined | nested    | rtl       | -3      | 22    |

  Rule: Form fields communicate hints and validation errors

    Scenario: A hint describes the control
      Given a form field with a hint
      When the form field renders
      Then the form field hint is visible
      And the form field control is described by "Use at least 4 characters"

    Scenario: Consumer descriptions survive hint changes, field movement, and control replacement
      Given a form field with a hint and a consumer description
      When the form field renders
      Then the form field control is described by "External guidance"
      And the form field control is described by "Use at least 4 characters"
      When the application changes the form field hint to "New help"
      Then the form field control is described by "External guidance"
      And the form field control is described by "New help"
      And the form field control is not described by "Use at least 4 characters"
      When the application moves the form field to another parent
      Then the form field control is described by "External guidance"
      And the form field control is described by "New help"
      When the application replaces the form field control with a separately described control
      Then the new form field control is described by "External guidance"
      And the new form field control is described by "New help"
      And the removed form field control is described only by "External guidance"

    Scenario: Always hiding the subscript keeps it hidden on focus
      Given a form field with an always-hidden hint
      When the form field renders
      Then the form field subscript is not displayed
      When the user focuses the form field control
      Then the form field subscript is not displayed

    Scenario: An automatic subscript appears on focus and while invalid
      Given a required form field with automatic subscript
      When the form field renders
      Then the form field subscript is transparent
      When the user focuses the form field control
      Then the form field subscript is opaque
      When the user leaves the form field control
      Then the form field control is invalid
      And the form field subscript is opaque
      And the form field error is visible

    Scenario: Validation errors replace the visible hint
      Given a required form field with hint and error
      When the form field renders
      Then the form field hint is visible
      When the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      And the form field error is visible
      And the form field hint is hidden
      And the form field control is described by "This field is required"
      When the user enters "Ada" in the form field control
      And the user leaves the form field control
      Then the form field control is valid
      And the form field hint is visible
      And the form field error is hidden
      And the form field control is not described by "This field is required"

    Scenario: Programmatic values update feedback only after validation is triggered
      Given a required form field with hint and error
      When the form field renders
      And the application sets the form field control value to "Ada"
      And the application sets the form field control value to ""
      Then the form field hint is visible
      And the form field error is hidden
      When the user focuses the form field control
      And the user leaves the form field control
      Then the form field error is visible
      When the application sets the form field control value to "Ada"
      Then the form field error is hidden
      When the application sets the form field control value to ""
      Then the form field error is visible

    Scenario: Native validation supplies an error when no error is slotted
      Given a required form field without an error message
      When the form field renders
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      And the native validation message is visible and describes the control
      When the user enters "Ada" in the form field control
      And the user leaves the form field control
      Then the form field control is valid
      And the form field error is hidden
      And the native validation message no longer describes the control

    Scenario: A manually forced error makes the control invalid
      Given a form field with a manually forced error
      When the form field renders
      Then the form field control is invalid
      And the form field error is visible
      And the form field control fails native validity
      When the application clears the form field error
      Then the form field control is valid
      And the form field control passes native validity

    Scenario: An application can apply and clear a forced error after rendering
      Given a form field with an error message
      When the form field renders
      And the application forces a form field error
      Then the form field control is invalid
      And the form field error is visible
      And the form field native validation message is "Reference is invalid"
      When the application clears the form field error
      Then the form field control is valid
      And the form field control passes native validity

    Scenario Outline: A forced error is visible for a read-only control
      Given a read-only <control> form field with an error message
      When the form field renders
      Then the form field control is valid
      And the form field error is hidden
      When the application forces a form field error
      Then the form field control is invalid
      And the form field error is visible
      And the form field subscript is opaque
      And the form field control is described by "Reference is invalid"
      And the form field control passes native validity
      When the user focuses the form field control
      And the user leaves the form field control
      And the application sets the form field control value to "Updated"
      Then the form field control is invalid
      And the form field error is visible
      When the application makes the form field control editable
      Then the form field control fails native validity
      And the form field error is visible
      When the application makes the form field control read-only
      And the application clears the form field error
      Then the form field control is valid
      And the form field error is hidden
      And the form field control is not described by "Reference is invalid"
      And the form field control passes native validity

      Examples:
        | control  |
        | input    |
        | textarea |

    Scenario: A control's custom validity is preserved and displayed
      Given a form field with an error message
      When the form field renders
      And the application sets the control's custom validity to "Server rejected reference"
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      And the form field error is visible
      And the form field native validation message is "Server rejected reference"
      When the application sets the control's custom validity to ""
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is valid
      And the form field error is hidden

    Scenario: Updating hint text updates the accessible description
      Given a form field with a hint
      When the form field renders
      And the application changes the form field hint to "New help"
      Then the form field control is described by "New help"
      And the form field control is not described by "Use at least 4 characters"
      When the application changes the form field hint text node to "Updated help"
      Then the form field control is described by "Updated help"
      And the form field control is not described by "New help"

    Scenario: Adding, replacing, and removing a hint updates the description
      Given a form field without a hint
      When the form field renders
      And the application adds a "hint" slot with text "First hint"
      Then the form field control is described by "First hint"
      And the form field hint displays "First hint"
      When the application replaces the "hint" slot with text "Second hint"
      Then the form field control is described by "Second hint"
      And the form field control is not described by "First hint"
      And the form field hint displays "Second hint"
      When the application removes the "hint" slot
      Then the form field control is not described by "Second hint"

    Scenario: Adding, replacing, and removing an error updates validation feedback
      Given a required form field without an error message
      When the form field renders
      And the application adds an "error" slot with text "First error"
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is described by "First error"
      And the form field error displays "First error"
      When the application replaces the "error" slot with text "Second error"
      Then the form field control is described by "Second error"
      And the form field control is not described by "First error"
      And the form field error displays "Second error"
      When the application removes the "error" slot
      Then the form field control is not described by "Second error"
      And the native validation message is visible and describes the control

    Scenario: Updating a forced error updates its description and native validity
      Given a form field with a manually forced error
      When the form field renders
      And the application changes the form field error text node to "Updated error"
      Then the form field control is described by "Updated error"
      And the form field control is not described by "Reference is invalid"
      And the form field native validation message is "Updated error"

    Scenario: Changing error text after clearing a forced error preserves control validity
      Given a form field with a manually forced error
      When the form field renders
      And the application clears the form field error
      And the application sets the control's custom validity to "Server rejected reference"
      And the application changes the form field error text node to "Updated error"
      Then the form field native validation message is "Server rejected reference"
      When the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      And the form field error displays "Updated error"

    Scenario: Removing a valid field does not remove another field's shared error description
      Given an invalid and a valid form field with the same error text
      When the form field renders
      Then the form field control is described by "Shared error"
      When the application removes the valid form field
      Then the form field control is described by "Shared error"

    Scenario: Identical hint and error text remains described after validation
      Given a required form field with identical hint and error text
      When the form field renders
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is described by "Shared guidance"
      When the user enters "Ada" in the form field control
      And the user leaves the form field control
      Then the form field control is valid
      And the form field control is described by "Shared guidance"

    Scenario: Resetting a form clears displayed validation
      Given a required form field in a form
      When the form field renders
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      When the application resets the form
      Then the form field control is valid
      And the form field hint is visible
      When the application sets the form field control value to "Ada"
      And the application sets the form field control value to ""
      Then the form field error is hidden
      When the user focuses the form field control
      And the user leaves the form field control
      Then the form field error is visible

    Scenario: Resetting a form preserves a manually forced error
      Given a form field with a manually forced error
      And the form field is inside a form
      When the form field renders
      Then the form field error is visible
      When the application resets the form
      Then the form field error is visible
      And the form field control fails native validity

    Scenario: Resetting a form preserves a read-only control's forced error
      Given a form field with a manually forced error and a read-only control
      And the form field is inside a form
      When the form field renders
      Then the form field control is invalid
      And the form field error is visible
      And the form field control is described by "Reference is invalid"
      When the application resets the form
      Then the form field control is invalid
      And the form field error is visible
      And the form field control passes native validity

  Rule: Required markers reflect the control

    Scenario: A required control shows a decorative required marker
      Given a required form field
      When the form field renders
      Then the form field is marked required
      And the required marker is visible and hidden from assistive technology
      And the form field control is accessible as "Name"

    Scenario: The required marker can be hidden without removing the requirement
      Given a required form field with the required marker hidden
      When the form field renders
      Then the form field is marked required
      And the form field has no required marker
      And the form field control is required

    Scenario: An optional control has no required marker
      Given an optional form field
      When the form field renders
      Then the form field is not marked required
      And the form field has no required marker

    Scenario: Changing the requirement updates the marker
      Given an optional form field
      When the form field renders
      And the application makes the form field control required
      Then the form field is marked required
      And the required marker is visible and hidden from assistive technology
      When the application makes the form field control optional
      Then the form field is not marked required
      And the form field has no required marker

  Rule: Form fields continue coordinating controls after DOM movement

    Scenario: A field reconnects before its first render
      When a form field reconnects before its first render
      Then the form field control is accessible as "Name"
      And the form field control is monitored for autofill
      When the user clicks the form field
      Then the form field control is focused
      When the user enters "Ada" in the form field control
      Then the form field label is floating

    Scenario: Label and hint changes while disconnected synchronize on reconnection
      Given a form field with a hint
      When the form field renders
      And the application selects the baseline appearance
      And the application changes the form field label and hint while disconnected
      Then the form field control is accessible as "Account"
      And the form field control is described by "Updated help"
      When the user focuses the form field control
      Then the form field label is floating
      And the outline notch matches the label "Account"
      When the application changes the form field label to "Account number"
      Then the outline notch matches the label "Account number" and is wider
      When the application changes the form field hint text node to "Later help"
      Then the form field control is described by "Later help"

    Scenario: Forced error changes while disconnected update validity after reconnection
      Given a form field with a manually forced error
      When the form field renders
      And the application changes the form field error while disconnected
      Then the form field control is described by "Updated error"
      And the form field native validation message is "Updated error"
      When the application changes the form field error text node to "Later error"
      Then the form field native validation message is "Later error"

    Scenario: Moving a form field preserves its control association and hint
      Given a form field with a hint
      When the form field renders
      And the application moves the form field to another parent
      Then the form field control is accessible as "Username"
      And the form field control is described by "Use at least 4 characters"
      When the user clicks the form field
      Then the form field control is focused
      When the user enters "Ada" in the form field control
      Then the form field label is floating

    Scenario: Moving an invalid form field preserves its validation feedback
      Given a required form field with hint and error
      When the form field renders
      And the user focuses the form field control
      And the user leaves the form field control
      And the application moves the form field to another parent
      Then the form field control is invalid
      And the form field error is visible
      And the form field control is described by "This field is required"
      When the user enters "Ada" in the form field control
      And the user leaves the form field control
      Then the form field control is valid
      And the form field hint is visible

    Scenario: Replacing a control transfers the field association
      Given a form field with a hint
      When the form field renders
      And the application replaces the form field control
      Then the new form field control is described by "Use at least 4 characters"
      And the removed form field control is not described by "Use at least 4 characters"
      When the user clicks the form field
      Then the new form field control is focused

    Scenario: Autofill monitoring follows a replaced control and a moved field
      Given a form field labelled "Name"
      When the form field renders
      And the application replaces the form field control
      Then the form field control is monitored for autofill
      And the removed form field control is no longer monitored for autofill
      When the application moves the form field to another parent
      Then the form field control is monitored for autofill
      When the browser autofills the form field control without an input event
      Then the form field label is floating

    Scenario: Replacing an invalid control does not transfer its invalid state
      Given a required form field with hint and error
      When the form field renders
      And the user focuses the form field control
      And the user leaves the form field control
      And the application replaces the form field control
      Then the new form field control is described by "Helpful hint"
      And the form field control is valid
      And the form field error is hidden

    Scenario: Moving a field into a shadow root transfers its descriptions
      Given a form field with a hint
      When the form field renders
      And the application moves the form field into a shadow root
      Then the form field control is described by "Use at least 4 characters"
      And the original document has no form field description
      When the application moves the form field to another parent
      Then the form field control is described by "Use at least 4 characters"
      And the original shadow root has no form field description

    Scenario: Moving a field between forms transfers its reset listener
      Given a required form field in two forms
      When the form field renders
      And the application moves the form field to the second form
      And the user focuses the form field control
      And the user leaves the form field control
      Then the form field control is invalid
      When the application resets the first form
      Then the form field control is invalid
      When the application resets the second form
      Then the form field control is valid

  Rule: Ready-made fields have consistent inline layout

    Scenario Outline: A ready-made field aligns with adjacent content and follows its host width
      Given an inline "<element>" with an adjacent button
      Then the ready-made field has an inline-block host
      And the ready-made field is vertically aligned with the button
      And the ready-made field and its form field are 270 pixels wide
      When the ready-made field width is limited to 150 pixels
      Then the ready-made field and its form field are 150 pixels wide
      When the ready-made field is displayed as a grid
      Then the ready-made field and its form field are 150 pixels wide
      When the ready-made field is placed in a 120 pixel wide flex container
      Then the ready-made field and its form field are 120 pixels wide

      Examples:
        | element          |
        | m3e-text-field   |
        | m3e-textarea     |
        | m3e-number-field |
        | m3e-date-field   |
        | m3e-combobox     |
        | m3e-dropdown     |
