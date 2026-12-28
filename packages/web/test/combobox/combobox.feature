Feature: Combobox
  Comboboxes support autocomplete with single and multiple values.

  Scenario: Validation and explicit error states use registered messages

    Given French comboboxes with required and explicit error states
    Then the required combobox validation message is "This field is required."
    And the combobox error fallback is "Invalid value." in language "en"
    When French combobox validation messages are registered
    Then the required combobox validation message is "Champ obligatoire."
    And the combobox error fallback is "Valeur invalide." in language "fr"

  Scenario: Nested autocomplete messages use their own translations and overrides

    Given a clearable combobox using French translations
    When French combobox and autocomplete messages are registered
    Then the combobox clear label is "Effacer la saisie"
    And the nested autocomplete empty message is "Aucun résultat" in language "fr"
    When the combobox input contains an unmatched value
    Then the combobox suggestion panel shows "Aucun résultat"
    When the French combobox autocomplete messages are replaced
    Then the combobox suggestion panel shows "Aucune correspondance"
    When the combobox results label is overridden
    Then the nested autocomplete results label formats 2 as "Custom 2"

  Scenario Outline: Suggestions remain accessible inside a <container>
    Given a combobox inside a "<container>"
    When the combobox renders
    And the combobox container opens
    Then its suggestion panel remains accessible and usable inside the combobox

    Examples:
      | container |
      | dialog    |
      | popover   |

  Scenario: Values initialize from options and reset
    Given a combobox with a selected option in a form
    When the combobox renders
    Then selection initializes and form reset restores the default

  Scenario: Selection presents labels and submits values
    Given a combobox with an initial option value
    When the combobox renders
    Then selection uses option values and labels

  Scenario: Free entry synchronizes while typing and commits once
    Given a combobox with an initial option value
    When the combobox renders
    Then free entry updates the form while typing and commits once

  Scenario: Canceling beforeinput prevents a text edit
    Given a combobox with an initial option value
    When the combobox renders
    Then canceling beforeinput preserves the input and value

  Scenario: Required selection rejects free entry
    Given a combobox requiring an option
    When the combobox renders
    Then unmatched text is discarded and selecting an option satisfies required

  Scenario: Programmatic values update required feedback after validation
    Given a combobox requiring an option
    When the combobox renders
    Then programmatic values preserve required feedback timing

  Scenario: Multiple selection creates and removes chips
    Given a multiple combobox with an initial value
    When the combobox renders
    Then option selection and free entry create distinct chips and reset correctly

  Scenario: Multiple combobox chips follow their option icons
    Given a multiple combobox with icon options and an initial value
    When the combobox renders
    Then initial and selected chips display their option icons
    And icon changes update the corresponding chip
    And a free-text chip has no option icon

  Scenario: Required multiple selection rejects unmatched chips
    Given a multiple combobox requiring options
    When the combobox renders
    Then unmatched text creates no chip but a selected option does

  Scenario: Programmatic values preserve order and latest updates
    Given a multiple combobox with an initial value
    When the combobox renders
    Then rapid value changes and mode switches preserve the latest values

  Scenario: Lazy option groups resolve values and labels
    Given a combobox awaiting grouped options
    When the combobox renders
    Then lazy grouped options resolve the initial value

  Scenario: Disabled and readonly fields preserve values
    Given a multiple combobox with an initial value
    When the combobox renders
    Then disabled and readonly modes block editing without losing values

  Scenario: Validation and presentation remain integrated
    Given a combobox requiring an option
    When the combobox renders
    Then labels and custom validation remain synchronized with the editor

  Scenario Outline: An explicit error is presented immediately
    Given a "<mode>" combobox with an explicit error and error text "<message>"
    When the combobox renders
    Then the combobox presents the explicit error "<expected>"
    When the application clears the combobox explicit error
    Then the combobox clears the explicit error presentation
    When the application enables the combobox explicit error
    Then the combobox presents the explicit error "<expected>"

    Examples:
      | mode   | message     | expected       |
      | single | Unavailable | Unavailable    |
      | multi  | Unavailable | Unavailable    |
      | single |             | Invalid value. |
      | multi  |             | Invalid value. |

  Scenario Outline: A read-only combobox displays a forced error
    Given a read-only "<mode>" combobox with a forced error
    When the combobox renders
    Then the read-only "<mode>" combobox presents and clears its forced error

    Examples:
      | mode   |
      | single |
      | multi  |

  Scenario: Enter commits chips without submitting and single entry submits
    Given a multiple combobox with an initial value
    When the combobox renders
    Then Enter commits a chip while single entry supports implicit submission

  Scenario: Clearing selection emits one input and change
    Given a combobox with an initial option value
    When the combobox renders
    Then clearing selection publishes one editing event sequence

  Scenario: Readonly changes close an open menu
    Given a combobox with an initial option value
    When the combobox renders
    Then making an open combobox readonly dismisses its menu

  Scenario: Slotted labels name chip controls
    Given a multiple combobox with an initial value
    When the combobox renders
    Then a slotted label names the editor and chip grid

  Scenario: Empty readonly chip fields are exempt from validation
    Given a multiple combobox requiring options
    When the combobox renders
    Then readonly chip fields do not report required errors

  Scenario: Composed chip fields retain standalone spacing and placeholder styles
    Given a multiple combobox with an initial value
    When the combobox renders
    Then chip field styles work across the combobox shadow boundary

  Scenario Outline: Text and content adornments retain their own presentation
    Given a "<mode>" combobox with text and content adornments
    When the combobox renders
    Then text and content adornments are displayed in their respective slots

    Examples:
      | mode   |
      | single |
      | chips  |

  Scenario: Many chips wrap and remain editable between text adornments
    Given a combobox with many chips and text adornments
    When the combobox renders
    Then chips wrap without overlapping the adornments and remain editable with overflow

  Scenario Outline: Adornments stay aligned with the first chip row
    Given a wrapped "<variant>" combobox with adornments in <direction> at density <density>
    When the combobox renders
    Then the combobox chips occupy multiple rows
    And the combobox adornments align with the first chip row
    When the application changes the combobox density and chip height
    Then the combobox adornments align with the first chip row
    When the application limits the combobox to one visible chip
    Then the combobox adornments align with the first chip row
    When the application hides the combobox chips
    Then the combobox adornments align with the chip overflow
    When the user clears the combobox
    Then the combobox adornments align with the empty editor
    When the application changes the combobox to single mode
    Then the combobox restores its single-mode adornment layout

    Examples:
      | variant  | direction | density |
      | outlined | ltr       | 0       |
      | filled   | rtl       | -3      |

  Scenario: Custom feedback is forwarded to the suggestion panel
    Given a combobox with custom feedback
    When the combobox renders
    Then custom empty and loading content follows updates and falls back to labels

  Scenario Outline: The clear button clears each mode and restores focus
    Given a clearable "<mode>" combobox in a form
    When the combobox renders
    Then the clear button clears values and preserves the reset default

    Examples:
      | mode     |
      | single   |
      | chips    |

  Scenario Outline: Clearing pending text does not commit it
    Given a combobox requiring an option
    When the combobox renders
    Then clearing pending text in "<mode>" mode emits input and clear without committing

    Examples:
      | mode     |
      | single   |
      | chips    |

  Scenario: Clear APIs respect state and custom icons
    Given a multiple combobox with an initial value
    When the combobox renders
    Then clear supports custom icons and respects disabled readonly and empty fields

  Scenario: Chip overflow changes presentation without changing values
    Given a multiple combobox with an initial value
    When the combobox renders
    Then max chips collapses unfocused chips and expands them on focus

  Scenario: Native input settings survive property changes and mode changes
    Given a combobox with input settings
    When the combobox renders
    Then input hints are forwarded with native enumerated semantics

  Scenario: Length constraints validate typed single entry
    Given a combobox with input settings
    When the combobox renders
    Then native length constraints validate typed entry without restricting selected options

  Scenario: Length constraints apply to each new chip
    Given a multiple combobox with an initial value
    When the combobox renders
    Then short chip entries report validation instead of creating chips

  Scenario Outline: Established selections follow option availability
    Given a "<mode>" combobox with grouped selected values
    When the combobox renders
    Then "<action>" reconciles established values without user events

    Examples:
      | mode         | action  |
      | single       | remove  |
      | single       | disable |
      | chips        | remove  |
      | chips        | disable |

  Scenario Outline: Lazy values become established only after resolving to enabled options
    Given a "<mode>" combobox awaiting its selected option
    When the combobox renders
    Then pending values survive disabled options and follow resolved option removal

    Examples:
      | mode     |
      | single   |
      | chips    |

  Scenario: Equivalent options preserve established values
    Given a "chips" combobox with grouped selected values
    When the combobox renders
    Then replacing a group and disabling one duplicate preserves available selections

  Scenario Outline: Option changes preserve pending editor text
    Given a combobox with an initial option value
    When the combobox renders
    Then disabling an option preserves "<mode>" editor text

    Examples:
      | mode     |
      | free     |
      | required |

  Scenario: Option changes retain unmatched chip values
    Given a multiple combobox with an initial value
    When the combobox renders
    Then disabling a selected option retains pending values and free entry chips

