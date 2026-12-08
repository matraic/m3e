Feature: Date field
  A date field combines segmented date and time entry with form-field presentation and pickers.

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
