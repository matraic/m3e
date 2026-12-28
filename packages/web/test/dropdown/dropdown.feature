Feature: Dropdown
  A dropdown combines option selection with form-field presentation.

  Scenario: Validation and explicit error states use registered messages

    Given French dropdowns with required and explicit error states
    Then the required dropdown validation message is "This field is required."
    And the dropdown error fallback is "Invalid value." in language "en"
    When French dropdown validation messages are registered
    Then the required dropdown validation message is "Champ obligatoire."
    And the dropdown error fallback is "Valeur invalide." in language "fr"

  Scenario: Nested select messages use their own translations

    Given a clearable dropdown using French translations
    When French dropdown and select messages are registered
    Then the dropdown clear label is "Effacer la sélection"
    And the nested select empty message is "Aucun choix" in language "fr"

  Scenario Outline: The listbox remains accessible inside a <container>
    Given a dropdown inside a "<container>"
    When the dropdown renders
    And the dropdown container opens
    Then its listbox remains accessible and usable inside the dropdown

    Examples:
      | container |
      | dialog    |
      | popover   |

  Scenario: Choosing an option updates the field and its form value
    Given a dropdown in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Banana" in the dropdown
    Then the dropdown value is "banana"
    And the dropdown form contains "banana"
    And the dropdown emitted "beforeinput,input,change"

  Scenario: Selected option icons appear in the dropdown value
    Given a dropdown in a form with icon options
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Banana" in the dropdown
    Then the dropdown value is "banana"
    And the dropdown form contains "banana"
    And the dropdown displays the selected option icons

  Scenario: Multiple values submit separately and render as text
    Given a multiple dropdown in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    And the user chooses "Banana" in the dropdown
    Then the dropdown values are "apple,banana"
    And the dropdown form contains "apple,banana"
    And the dropdown displays "Apple, Banana"

  Scenario: Reset restores the initially selected option
    Given a dropdown with an initially selected option in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Banana" in the dropdown
    And the application clears the recorded dropdown events
    And the dropdown form is reset
    Then the dropdown value is "apple"
    And the dropdown form contains "apple"
    And the dropdown emitted ""

  Scenario: A required field reports missing selection
    Given a required dropdown in a form
    When the dropdown renders
    Then the dropdown is invalid
    And the dropdown error is visible
    When the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown is valid

  Scenario: Form validation presents required feedback without focus
    Given a required dropdown in a form
    When the dropdown renders
    Then the dropdown error is hidden
    When the application checks the dropdown form validity
    Then the dropdown error is visible
    When the application sets the dropdown value to "apple"
    Then the dropdown error is hidden
    When the application sets the dropdown value to ""
    Then the dropdown error is visible

  Scenario: Validation before the first render presents required feedback
    Given a required dropdown in a form
    When the dropdown renders
    And the application validates a newly connected dropdown immediately
    Then the dropdown error is visible

  Scenario: Choosing an empty option presents required feedback without leaving the field
    Given a required "empty option" dropdown in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "None" in the dropdown
    Then the dropdown error is visible
    When the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown error is hidden

  Scenario Outline: A required dropdown displays an error only after interaction
    Given a required "<mode>" dropdown in a form
    When the dropdown renders
    Then the dropdown is missing a required value
    And the dropdown error is hidden
    When the user focuses the dropdown
    Then the dropdown error is hidden
    When the user leaves the dropdown
    Then the dropdown error is visible
    When the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown error is hidden

    Examples:
      | mode           |
      | single         |
      | multiple       |
      | empty value    |
      | empty selected |

  Scenario Outline: Reset clears required feedback and restores an empty initial selection
    Given a required "<mode>" dropdown in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown error is hidden
    When the dropdown form is reset
    Then the dropdown is missing a required value
    And the dropdown displays ""
    And the dropdown error is hidden
    And the dropdown is pristine and untouched
    When the user focuses the dropdown
    And the user leaves the dropdown
    Then the dropdown error is visible

    Examples:
      | mode           |
      | single         |
      | multiple       |
      | empty value    |
      | empty selected |

  Scenario: Reset clears required feedback when the value has not changed
    Given a required dropdown in a form
    When the dropdown renders
    And the user focuses the dropdown
    And the user leaves the dropdown
    Then the dropdown error is visible
    When the dropdown form is reset
    Then the dropdown is missing a required value
    And the dropdown error is hidden
    And the dropdown is pristine and untouched

  Scenario: Reset restores a valid initial selection and clears required feedback
    Given a required dropdown with an initially selected option
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "None" in the dropdown
    Then the dropdown error is visible
    When the dropdown form is reset
    Then the dropdown value is "apple"
    And the dropdown form contains "apple"
    And the dropdown error is hidden
    And the dropdown is pristine and untouched

  Scenario: A value set immediately after reset remains selected
    Given a required dropdown in a form
    When the dropdown renders
    And the user focuses the dropdown
    And the user leaves the dropdown
    Then the dropdown error is visible
    When the application resets the dropdown form and sets its value to "banana"
    Then the dropdown value is "banana"
    And the dropdown form contains "banana"
    And the dropdown displays "Banana"
    And the dropdown error is hidden

  Scenario: Reapplying an empty value immediately after reset keeps required feedback hidden
    Given a required dropdown in a form
    When the dropdown renders
    And the user focuses the dropdown
    And the user leaves the dropdown
    Then the dropdown error is visible
    When the application resets the dropdown form and reapplies an empty value
    Then the dropdown is missing a required value
    And the dropdown error is hidden

  Scenario: Setting an empty option immediately after reset keeps required feedback hidden
    Given a required "empty option" dropdown in a form
    When the dropdown renders
    And the user focuses the dropdown
    And the user leaves the dropdown
    Then the dropdown error is visible
    When the application resets the dropdown form and sets its value to ""
    Then the dropdown is missing a required value
    And the dropdown error is hidden
    And the dropdown is pristine and untouched

  Scenario: Adding options does not show an error on an untouched required dropdown
    Given a required dropdown in a form
    When the dropdown renders
    And the application adds "Pear" to the dropdown
    Then the dropdown is missing a required value
    And the dropdown error is hidden

  Scenario: The empty-state label and custom content are forwarded
    Given an empty dropdown with custom empty-state content
    When the dropdown renders
    And the user opens the dropdown
    Then the dropdown panel displays "Choose a country first"
    And the dropdown announces "No cities"

  Scenario: A clear button clears the selection
    Given a clearable dropdown with an initially selected option in a form
    When the dropdown renders
    And the user clears the dropdown
    Then the dropdown has no value
    And the dropdown emitted "input,change,clear"

  Scenario: Clearing a required dropdown presents required feedback
    Given a clearable required dropdown with an initially selected option
    When the dropdown renders
    And the user clears the dropdown
    Then the dropdown is missing a required value
    And the dropdown error is visible

  Scenario: A pending value applies when options arrive
    Given an empty dropdown with value "pear"
    When the dropdown renders
    And the application adds "Pear" to the dropdown
    Then the dropdown value is "pear"
    And the dropdown displays "Pear"

  Scenario: Canceling beforeinput prevents a selection
    Given a dropdown in a form
    When the dropdown renders
    And the application cancels dropdown beforeinput
    And the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown has no value

  Scenario: Programmatically selecting and deselecting an option updates the field
    Given a dropdown in a form
    When the dropdown renders
    And the application selects "Apple" in the dropdown
    Then the dropdown value is "apple"
    And the dropdown form contains "apple"
    When the application selects "Banana" in the dropdown
    Then the dropdown value is "banana"
    And the dropdown form contains "banana"
    And the dropdown displays "Banana"
    When the application deselects "Banana" in the dropdown
    Then the dropdown has no value
    And the dropdown emitted no selection events

  Scenario: Programmatic option selection preserves multiple values
    Given a multiple dropdown in a form
    When the dropdown renders
    And the application selects "Apple" in the dropdown
    And the application selects "Banana" in the dropdown
    Then the dropdown values are "apple,banana"
    And the dropdown form contains "apple,banana"
    When the application deselects "Apple" in the dropdown
    Then the dropdown values are "banana"
    And the dropdown form contains "banana"
    And the dropdown emitted no selection events

  Scenario: Setting a multiple value updates the options without losing selections
    Given a multiple dropdown in a form
    When the dropdown renders
    And the application sets the dropdown values to "apple,banana"
    Then the dropdown values are "apple,banana"
    And the dropdown form contains "apple,banana"
    And the dropdown displays "Apple, Banana"
    And the dropdown emitted no selection events

  Scenario: Prefix and suffix content are forwarded
    Given a dropdown with prefix and suffix content
    When the dropdown renders
    Then the dropdown forwards its prefix and suffix

  Scenario Outline: Text adornments follow the select and clear button layout
    Given a clearable "<direction>" dropdown with text adornments
    When the dropdown renders
    Then the dropdown text adornments appear around the select
    When the application changes the dropdown text adornments
    Then the dropdown displays the updated text adornments
    When the application removes the dropdown text adornments
    Then the dropdown has no text adornments

    Examples:
      | direction |
      | ltr       |
      | rtl       |

  Scenario Outline: A non-editable field cannot be cleared
    Given a clearable dropdown with value "apple" and state "<state>"
    When the dropdown renders
    Then the dropdown value is "apple"
    And the dropdown form contains <submitted>
    And the dropdown has no clear button
    When the application clears the dropdown
    Then the dropdown value is "apple"
    And the dropdown emitted no selection events

    Examples:
      | state    | submitted |
      | disabled | ""        |
      | readonly | "apple"   |

  Scenario: A selected option is removed or disabled
    Given a dropdown with value "apple" in a form
    When the dropdown renders
    And the application removes the "Apple" option from the dropdown
    Then the dropdown has no value
    When the application selects "Banana" in the dropdown
    Then the dropdown value is "banana"
    When the application disables the "Banana" option in the dropdown
    Then the dropdown has no value
    And the dropdown form contains ""
    And the dropdown emitted no selection events

  Scenario: Changing to single selection retains the first value
    Given a multiple dropdown in a form
    When the dropdown renders
    And the application sets the dropdown values to "apple,banana"
    Then the dropdown values are "apple,banana"
    When the application changes the dropdown to single selection
    Then the dropdown value is "apple"
    And the dropdown form contains "apple"
    And the dropdown displays "Apple"

  Scenario: Reset restores the value attribute after a selection
    Given a dropdown with value "apple" in a form
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "Banana" in the dropdown
    And the dropdown form is reset
    Then the dropdown value is "apple"
    And the dropdown displays "Apple"

  Scenario: An empty option does not satisfy a required field
    Given a required dropdown with an empty option
    When the dropdown renders
    And the user opens the dropdown
    And the user chooses "None" in the dropdown
    Then the dropdown is invalid
    When the user opens the dropdown
    And the user chooses "Apple" in the dropdown
    Then the dropdown is valid

  Scenario: Custom validity can be applied and cleared
    Given a dropdown in a form
    When the dropdown renders
    And the application sets the dropdown custom validity to "Choose another fruit"
    Then the dropdown validation message is "Choose another fruit"
    And the dropdown is invalid
    When the application sets the dropdown custom validity to ""
    Then the dropdown is valid

  Scenario: Manual validation follows the error text
    Given a dropdown with manual error text "Fruit is unavailable"
    When the dropdown renders
    Then the dropdown presents its manual error
    Then the dropdown validation message is "Fruit is unavailable"
    When the application changes the dropdown error text to "Choose another fruit"
    Then the dropdown validation message is "Choose another fruit"
    When the application clears the dropdown manual error
    Then the dropdown is valid
    And the dropdown clears its manual error presentation
    When the application enables the dropdown manual error
    Then the dropdown presents its manual error
    When the application changes the dropdown error text to ""
    Then the dropdown validation message is "Invalid value."
    And the dropdown displays error text "Invalid value."

  Scenario: A read-only dropdown displays a forced error
    Given a read-only dropdown with a forced error
    When the dropdown renders
    Then the read-only dropdown presents and clears its forced error

  Scenario: Reset preserves a manually forced error
    Given a dropdown with manual error text "Fruit is unavailable"
    When the dropdown renders
    Then the dropdown presents its manual error
    When the dropdown form is reset
    Then the dropdown presents its manual error
    And the dropdown validation message is "Fruit is unavailable"

  Scenario: A manual error applied immediately after reset remains visible
    Given a required dropdown in a form
    When the dropdown renders
    And the application resets the dropdown form and applies a manual error
    Then the dropdown presents its manual error
    And the dropdown validation message is "Fruit is unavailable"

  Scenario: Manual validation without error text uses the fallback message
    Given a dropdown with manual error text ""
    When the dropdown renders
    Then the dropdown presents its manual error
    And the dropdown validation message is "Invalid value."
    When the application clears the dropdown manual error
    Then the dropdown clears its manual error presentation
    When the application enables the dropdown manual error
    Then the dropdown presents its manual error

  Scenario: Slotted error content does not override the error text
    Given a dropdown with manual error text "Fruit is unavailable" and slotted error content
    When the dropdown renders
    Then the dropdown validation message is "Fruit is unavailable"
    And the dropdown displays the error "Fruit is unavailable"

  Scenario: A slotted label names the select
    Given a dropdown with a slotted label "Favorite fruit"
    When the dropdown renders
    Then the dropdown combobox is named "Favorite fruit"

  Scenario: Empty-state settings are forwarded at runtime
    Given an empty dropdown in a form
    When the dropdown renders
    And the user opens the dropdown
    Then the dropdown panel displays "No options"
    When the application changes the dropdown empty-state label to "No cities"
    Then the dropdown panel displays "No cities"
    When the application hides the dropdown empty state
    Then the dropdown listbox is hidden

