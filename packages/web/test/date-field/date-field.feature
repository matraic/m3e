Feature: Date field
  A date field combines segmented date and time entry with form-field presentation and pickers.

  Scenario: Nested date controls use their own registered translations
    Given a date field using French
    When the localized date field renders
    And the user opens the date field calendar
    Then the date field segment "Month" is visible
    And the date field calendar action "Next month" is visible
    And the date field action "Open time picker" uses language "en"
    When French date field child translations are registered
    Then the date field segment "Mois" is visible
    And the date field calendar action "Mois suivant" is visible
    And the date field calendar action "Confirmer" is visible
    And the date field action "Ouvrir l'heure" uses language "fr"
    When date field labels are overridden
    Then the date field segment "M" is visible
    And the date field calendar action "Forward" is visible
    When the date field label overrides are removed
    Then the date field segment "Mois" is visible
    And the date field calendar action "Mois suivant" is visible
    When the user closes the translated date field calendar
    And the user opens the translated date field timepicker
    Then the date field timepicker field "Heure picker" is visible
    And the date field timepicker action "Valider l'heure" is visible
    When the date field hour label is overridden
    Then the date field timepicker field "H" is visible
    When the date field hour label override is removed
    Then the date field timepicker field "Heure picker" is visible

  Rule: Date fields provide the appropriate controls

    Scenario Outline: Each mode offers its corresponding pickers
      Given a date field in "<type>" mode
      When the date field renders
      Then the date field has <date> calendar buttons and <time> timepicker buttons
      And the date field has <date> month segments and <time> hour segments

      Examples:
        | type     | date | time |
        | date     | 1    | 0    |
        | time     | 0    | 1    |
        | datetime | 1    | 1    |

    Scenario: Picker buttons can use custom labels and icons
      Given a datetime field with custom picker buttons
      When the date field renders
      Then both picker buttons display their custom labels and icons

    Scenario: A newly connected date field can be focused immediately
      Given a date field in "date" mode
      When the date field renders
      Then a newly connected date field focuses its first segment immediately

    Scenario: Integrated picker labels can be localized
      Given a datetime field with localized picker labels
      When the date field renders
      And the user opens the localized date field calendar
      Then the calendar displays its localized labels
      When the user opens the localized date field timepicker
      Then the timepicker displays its localized labels
      When the application updates a date field picker label
      Then the timepicker displays the updated label

    Scenario: Special-date descriptions are forwarded to the calendar
      Given a datetime field with special dates
      When the date field renders
      And the date field marks "2026-01-20" as special with label "Holiday"
      And the user opens the date field calendar
      Then the date field calendar item "January 20, 2026" has description "Holiday"

    Scenario: The modal calendar displays its localized header
      Given a datetime field with localized picker labels
      When the date field renders
      And the user opens the localized date field calendar on a narrow screen
      Then the modal calendar displays its localized header

    Scenario: Calendar presentation and highlighted dates can be configured
      Given a datetime field with calendar configuration
      When the date field renders
      And the user opens the date field calendar
      Then the calendar opens in the configured year view
      When the application changes the date field calendar configuration
      And the user reopens the date field calendar
      Then the calendar highlights the configured date
      When the date field calendar is recreated
      And the user reopens the date field calendar
      Then the calendar highlights the configured date

    Scenario: Timepicker presentation and input mode can be configured
      Given a datetime field with timepicker configuration
      When the date field renders
      And the user opens the date field timepicker
      Then the timepicker uses the configured presentation and input mode

    Scenario: A shared picker variant applies to both pickers
      Given a datetime field with a modal picker variant
      When the date field renders
      Then both date field pickers open as modal
      When the application changes the date field picker variant to docked
      Then both date field pickers open as docked

  Rule: Date fields participate in forms

    Scenario: A required date field validates, submits, and resets
      Given a required date field in a form
      When the date field renders
      Then the empty date field is invalid
      When the application sets the date field value
      Then the date field and form contain the selected date
      When the date field form is reset
      Then the date field and form are empty

    Scenario: Programmatic values update required feedback after validation
      Given a required date field in a form
      When the date field renders
      Then programmatic date values preserve required feedback timing

    Scenario: Reporting a required date field focuses its input
      Given a required date field in a form
      When the date field renders
      And the application reports the date field validity
      Then the first date segment is focused
      And the date field displays its validation error
      When the date field form is reset
      Then the date field hides its validation error

    Scenario: A date field restores its initial value after reconnection
      Given a date field with an initial date in a form
      When the date field renders
      And the application sets the date field value
      And the date field reconnects to its form
      And the date field form is reset
      Then the initial date field value is restored

    Scenario: Custom validity can be set before the date field renders
      Given a date field in "date" mode
      When the date field renders
      Then date field custom validity works before connection and can be cleared

    Scenario: A manual error can be applied and cleared
      Given a date field with a manual error
      When the date field renders
      Then the date field reports its manual error
      When the application clears the date field error
      Then the date field is valid

    Scenario: A read-only date field displays a forced error
      Given a read-only date field with a forced error
      When the date field renders
      Then the read-only date field presents and clears its forced error

    Scenario: A clearable date field clears its value and dispatches events
      Given a clearable date field with a selected date
      When the date field renders
      And the user clears the date field
      Then the date field is empty and dispatches input followed by clear

    Scenario: Disabled and read-only date fields cannot open their pickers
      Given disabled and read-only datetime fields
      When the date field renders
      Then their date and timepicker buttons are disabled

    Scenario: A disabled fieldset disables the date field
      Given a date field in a disabled fieldset
      When the date field renders
      Then the date field is disabled and excluded from form submission

    Scenario: Date and time constraints update the field and picker
      Given a datetime field with a selected date and time
      When the date field renders
      And the application restricts the date field
      Then the date field reports its date constraint
      When the user opens the date field calendar
      Then unavailable dates are disabled in the date field calendar

    Scenario: Reset clears a partially entered date
      Given a required date field in a form
      When the date field renders
      And the user partially enters a date
      And the date field form is reset
      Then the date field's date segments are empty

    Scenario: Canceling beforeinput prevents a date field edit
      Given a datetime field with a selected date and time
      When the date field renders
      And the application cancels date field beforeinput
      And the user increments the date field hour
      Then the date field contains January 15, 2026 at 14:30

  Rule: Pickers update their date field

    Scenario: The calendar updates the date without discarding its time
      Given a datetime field with a selected date and time
      When the date field renders
      And the user opens the date field calendar
      And the user selects January 20, 2026 in the date field calendar
      And the user confirms the date field calendar
      Then the date field contains January 20, 2026 at 14:30

    Scenario: The timepicker updates the time without discarding its date
      Given a datetime field with a selected date and time
      When the date field renders
      And the user opens the date field timepicker
      And the user changes the date field timepicker hour to 15
      And the user confirms the date field timepicker
      Then the date field contains January 15, 2026 at 15:30

    Scenario: The calendar preserves an incomplete time in a datetime field
      Given an empty 24-hour datetime field in a form
      When the date field renders
      And the user types "14" in the "Hour" date field segment
      And the user opens the date field calendar
      And the user selects January 20, 2026 in the date field calendar
      And the application observes date field editing events
      And the user confirms the date field calendar
      Then the "Year" date field segment has value "2026"
      And the "Month" date field segment has value "1"
      And the "Day" date field segment has value "20"
      And the "Hour" date field segment has value "14"
      And the "Minute" date field segment is empty
      And the date field and form have an incomplete datetime
      And the date field editing events are "change"
      When the user types "30" in the "Minute" date field segment
      Then the date field and form contain local datetime "2026-01-20T14:30"

    Scenario: The timepicker preserves an incomplete date in a datetime field
      Given an empty 24-hour datetime field in a form
      When the date field renders
      And the user types "01" in the "Month" date field segment
      And the user types "2030" in the "Year" date field segment
      And the user opens the date field timepicker
      And the user fills date field timepicker "Hour" with "14"
      And the user fills date field timepicker "Minute" with "30"
      And the application observes date field editing events
      And the user confirms the date field timepicker
      Then the "Year" date field segment has value "2030"
      And the "Month" date field segment has value "1"
      And the "Day" date field segment is empty
      And the "Hour" date field segment has value "14"
      And the "Minute" date field segment has value "30"
      And the date field and form have an incomplete datetime
      And the date field editing events are "change"
      When the user types "15" in the "Day" date field segment
      Then the date field and form contain local datetime "2030-01-15T14:30"

    Scenario: Canceling timepicker edits does not emit field editing events
      Given a datetime field with a selected date and time
      When the date field renders
      And the application observes date field editing events
      And the user opens the date field timepicker
      And the user changes the date field timepicker hour to 15
      Then the date field editing events are ""
      When the user cancels the date field timepicker
      Then the date field contains January 15, 2026 at 14:30
      And the date field editing events are ""

    Scenario: Canceling field beforeinput does not prevent picker edits
      Given a datetime field with a selected date and time
      When the date field renders
      And the application observes date field editing events
      And the application cancels date field beforeinput
      And the user opens the date field timepicker
      And the user changes the date field timepicker hour to 15
      Then the date field timepicker hour is "15"
      And the date field editing events are ""
      When the user confirms the date field timepicker
      Then the date field contains January 15, 2026 at 15:30
      And the date field editing events are "change"

  Rule: Segmented time entry updates the field and its form

    Scenario: A complete 24-hour time entered into an empty field is submitted
      Given an empty required 24-hour time field in a form
      When the date field renders
      And the application observes date field editing events
      And the user enters 14:30 in the time field
      And the user leaves the date field
      Then the date field and form contain 14:30
      And the date field editing events are "beforeinput, input, beforeinput, input, beforeinput, input, beforeinput, input, change"

    Scenario Outline: Clear removes an incomplete buffered entry
      Given an empty clearable "<type>" field in a form
      When the date field renders
      And the application observes date field editing events
      And the user types "1" in the "<segment>" date field segment
      Then the date field clear button is visible
      When the user clicks the date field clear button
      Then the required date field has empty segments and a missing value
      And the date field clear button is hidden
      And the date field editing events are "beforeinput, input, change, input, clear"

      Examples:
        | type     | segment |
        | date     | Year    |
        | time     | Hour    |
        | datetime | Year    |

    Scenario: The clear method removes an incomplete buffered entry
      Given an empty clearable "time" field in a form
      When the date field renders
      And the application observes date field editing events
      And the user types "1" in the "Hour" date field segment
      And the application clears the date field
      Then the required date field has empty segments and a missing value
      And the date field editing events are "beforeinput, input, input, clear"
      When the user types "2" in the "Hour" date field segment
      Then the "Hour" date field segment has value "2"

    Scenario: Removing the last segment hides the clear button
      Given an empty clearable "time" field in a form
      When the date field renders
      And the user types "1" in the "Hour" date field segment
      Then the date field clear button is visible
      When the user deletes the current date field segment
      Then the date field clear button is hidden

  Rule: Enter can submit a date field's form

    Scenario Outline: Enter submits while editing a date field
      Given a "<type>" date field in a form for implicit submission
      When the date field renders
      Then Enter submits the date field form once without editing the segment

      Examples:
        | type     |
        | date     |
        | time     |
        | datetime |

    Scenario: A second blocking control prevents submission without a submit button
      Given a "date" date field in a form for implicit submission
      When the date field renders
      Then another blocking control prevents date field submission

    Scenario: Canceled Enter and a disabled default button prevent submission
      Given a "date" date field in a form for implicit submission
      When the date field renders
      Then cancellation and a disabled button prevent date field submission, but read-only does not

    Scenario Outline: Enter in an open picker does not submit the form
      Given a "datetime" date field in a form for implicit submission
      When the date field renders
      Then Enter confirms the date field "<picker>" without submitting

      Examples:
        | picker     |
        | calendar   |
        | timepicker |

    Scenario Outline: Enter validates before submitting the date field
      Given a required date field with a "<submitter>" implicit submitter
      When the date field implicit submission form renders
      Then Enter reports the invalid date field and submits when valid

      Examples:
        | submitter |
        | native    |
        | m3e       |
        | none      |

    Scenario Outline: Validation overrides allow an invalid date field to submit
      Given a required date field with a "<submitter>" implicit submitter
      When the date field implicit submission form renders
      Then Enter submits the invalid date field without validation

      Examples:
        | submitter         |
        | form-novalidate   |
        | button-novalidate |
        | m3e-novalidate    |
        | none-novalidate   |

    Scenario Outline: Enter validates other controls from the date field
      Given a required date field with a "<submitter>" implicit submitter
      When the date field implicit submission form renders
      Then another invalid control prevents date field submission

      Examples:
        | submitter |
        | native    |
        | none      |

    Scenario: Date field submission respects cancellation and modifiers
      Given a required date field with a "native" implicit submitter
      When the date field implicit submission form renders
      Then canceled and modified Enter and disabled or canceled buttons do not submit the date field form

    Scenario: A custom validity error prevents date field submission
      Given a required date field with a "native" implicit submitter
      When the date field implicit submission form renders
      Then custom validity prevents date field submission until cleared

    Scenario: A partial date prevents implicit submission
      Given a required date field with a "native" implicit submitter
      When the date field implicit submission form renders
      Then a partially entered date field prevents submission until complete

    Scenario Outline: Date field Enter uses an externally associated submitter
      Given a required date field with an external "<submitter>" implicit submitter
      When the date field implicit submission form renders
      Then Enter submits the date field form using the external submitter

      Examples:
        | submitter |
        | native    |
        | image     |
