Feature: Calendar
  Calendars support date selection, date restrictions, and navigation between periods.

  Rule: Calendar navigation labels can be translated

    Scenario: Calendar labels follow translations unless explicitly overridden
      Given a calendar using language "fr-CA"
      When the localized calendar renders
      Then the calendar navigation label "Next month" uses language "en"
      When French calendar translations are registered
      Then the calendar navigation label "Mois suivant" uses language "fr"
      When the calendar next-month label is set to "Forward"
      Then the calendar navigation label "Forward" has no language override
      When the calendar next-month label is removed
      Then the calendar navigation label "Mois suivant" uses language "fr"
      When the calendar language changes to "en"
      Then the calendar navigation label "Next month" uses language "en"

  Rule: Dates and ranges can be selected

    Scenario: Selecting a date dispatches a change event
      Given a calendar starting at "2026-01-15" with selected date "2026-01-15"
      When the calendar renders
      And the application observes calendar changes
      And the user selects the date five days after the active date
      Then the calendar dispatches 1 change event
      And the selected date is "2026-01-20"
      And exactly 1 date is marked as pressed

    Scenario: Date boundaries disable out-of-range days and month navigation
      Given a calendar starting at "2026-01-15" with dates limited to "2026-01-10" through "2026-01-20"
      When the calendar renders
      Then the calendar shows the period "Jan 2026"
      And 20 dates are disabled
      And the "Previous month" navigation button is disabled
      And the "Next month" navigation button is disabled

    Scenario: Navigate to the next month
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the user activates the "Next month" navigation button
      Then the calendar shows the period "Feb 2026"

    Scenario: Selecting a date completes a range
      Given a calendar starting at "2026-01-10" with range start "2026-01-10"
      When the calendar renders
      And the user selects the date five days after the active date
      Then the selected range is "2026-01-10" through "2026-01-15"

    Scenario: A blackout date cannot be selected
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application observes calendar changes
      And the application blacks out the 20th day of the month
      Then 1 date is disabled
      When the user selects the date five days after the active date
      Then no date is selected
      And the calendar dispatches 0 change event

    Scenario: Selecting an earlier date restarts an incomplete range
      Given a calendar starting at "2026-01-15" with range start "2026-01-15"
      When the calendar renders
      And the user selects the date five days before the active date
      Then the range starts at "2026-01-10" with no end

    Scenario: Selecting a date after a completed range starts a new range
      Given a calendar with range "2026-01-10" through "2026-01-15"
      When the calendar renders
      And the user selects "January 20, 2026" in the calendar grid
      Then the range starts at "2026-01-20" with no end

    Scenario: Dates in a selected range are marked as pressed
      Given a calendar with range "2026-01-10" through "2026-01-15"
      When the calendar renders
      Then every date from "2026-01-10" through "2026-01-15" is marked as pressed
      And the calendar grid item "January 9, 2026" is not pressed
      And the calendar grid item "January 16, 2026" is not pressed
      And the calendar grid item "January 10, 2026" has description "Range start"
      And the calendar grid item "January 12, 2026" has no description
      And the calendar grid item "January 15, 2026" has description "Range end"

    Scenario: Range endpoint descriptions use registered translations
      Given a calendar with range "2026-01-10" through "2026-01-15"
      And a calendar using language "fr"
      When the localized calendar renders
      And French calendar translations are registered
      Then the calendar grid item "10 janvier 2026" has description "Début de la plage"
      And the calendar grid item "15 janvier 2026" has description "Fin de la plage"

    Scenario: Range endpoint descriptions can be overridden
      Given a calendar with range "2026-01-10" through "2026-01-15" and labels "Arrival date" and "Departure date"
      When the calendar renders
      Then the calendar grid item "January 10, 2026" has description "Arrival date"
      And the calendar grid item "January 15, 2026" has description "Departure date"

    Scenario: Special dates have a generic accessible description
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application marks "2026-01-20" as special
      Then the calendar grid item "January 20, 2026" has description "Special date"
      And the calendar grid item "January 21, 2026" has no description

    Scenario: Special dates can provide a specific accessible description
      Given a calendar with range "2026-01-10" through "2026-01-15"
      When the calendar renders
      And the application marks "2026-01-10" as special
      And the application provides a label for "2026-01-10" as "Public holiday"
      Then the calendar grid item "January 10, 2026" has description "Range start Public holiday"

    Scenario: The generic special-date description uses registered translations
      Given a calendar starting at "2026-01-15"
      And a calendar using language "fr"
      When the localized calendar renders
      And French calendar translations are registered
      And the application marks "2026-01-20" as special
      Then the calendar grid item "20 janvier 2026" has description "Date spéciale"

    Scenario: The generic special-date description can be overridden
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application marks "2026-01-20" as special
      And the application provides a label for "2026-01-20" as "Holiday"
      Then the calendar grid item "January 20, 2026" has description "Holiday"

    Scenario Outline: Keyboard navigation moves focus without selecting a date
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the user focuses the active date
      And the user presses "<key>" in the calendar
      Then the calendar grid focuses "<date>"
      And no date is selected

      Examples:
        | key          | date              |
        | Home         | January 1, 2026   |
        | End          | January 31, 2026  |
        | ArrowUp      | January 8, 2026   |
        | ArrowDown    | January 22, 2026  |
        | PageUp       | December 15, 2025 |
        | PageDown     | February 15, 2026 |
        | Alt+PageDown | January 15, 2027  |

    Scenario: Horizontal navigation follows local direction changes
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the calendar's surrounding direction is "rtl"
      And the user focuses the active date
      And the user presses "ArrowRight" in the calendar
      Then the calendar grid focuses "January 14, 2026"
      When the calendar's surrounding direction is "ltr"
      And the user presses "ArrowRight" in the calendar
      Then the calendar grid focuses "January 15, 2026"

    Scenario: A calendar uses its final direction after rapid moves

      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application moves the calendar between opposite direction scopes
      And the user focuses the active date
      And the user presses "ArrowRight" in the calendar
      Then the calendar grid focuses "January 14, 2026"

  Rule: Calendars support different views and navigation labels

    Scenario: An invalid start view falls back to month
      Given a calendar starting at "2026-01-15" with start view "bogus"
      When the calendar renders
      Then the start view is "month"
      And the "Next month" navigation button is visible

    Scenario: A calendar can start in year view
      Given a calendar starting at "2026-01-15" with start view "year"
      When the calendar renders
      Then the "Next year" navigation button is visible
      And the "Previous year" navigation button is visible

    Scenario: A calendar can start in multi-year view
      Given a calendar starting at "2026-01-15" with start view "multi-year"
      When the calendar renders
      Then the "Next 24 years" navigation button is visible
      And the "Previous 24 years" navigation button is visible

    Scenario Outline: Year and multi-year navigation follow local direction changes
      Given a calendar starting at "2026-01-15" with start view "<view>"
      When the calendar renders
      And the calendar's surrounding direction is "rtl"
      And the user focuses the active date
      And the user presses "ArrowLeft" in the calendar
      Then the calendar grid focuses "<next>"
      When the calendar's surrounding direction is "ltr"
      And the user presses "ArrowLeft" in the calendar
      Then the calendar grid focuses "<initial>"

      Examples:
        | view       | next     | initial |
        | year       | February | January |
        | multi-year | 2027     | 2026    |

    Scenario: Navigate years in year view
      Given a calendar starting at "2026-01-15" with start view "year"
      When the calendar renders
      And the user activates the "Next year" navigation button
      Then the active year is 2027
      When the user activates the "Previous year" navigation button
      And the user activates the "Previous year" navigation button
      Then the active year is 2025

    Scenario: Navigation buttons use custom labels
      Given a calendar starting at "2026-01-15" with month navigation labels "Earlier" and "Later"
      When the calendar renders
      Then the "Earlier" navigation button is visible
      And the "Later" navigation button is visible

    Scenario: The period button opens multi-year view
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the user activates the "Jan 2026" navigation button
      Then the "Next 24 years" navigation button is visible

    Scenario: Choosing a year and month returns to the month view
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the user activates the "Jan 2026" navigation button
      And the user selects "2028" in the calendar grid
      Then the "Next year" navigation button is visible
      When the user selects "April" in the calendar grid
      Then the calendar shows the period "Apr 2028"

    Scenario: Navigation stops at month boundaries across years
      Given a calendar starting at "2026-01-15" with dates limited to "2025-12-10" through "2026-02-20"
      When the calendar renders
      And the user activates the "Previous month" navigation button
      Then the calendar shows the period "Dec 2025"
      And the "Previous month" navigation button is disabled
      When the user activates the "Next month" navigation button
      And the user activates the "Next month" navigation button
      Then the calendar shows the period "Feb 2026"
      And the "Next month" navigation button is disabled

  Rule: Applications can disable dates

    Scenario: Weekend blackout dates are disabled
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application blacks out weekends
      Then at least 8 dates are disabled

    Scenario: Clearing blackout dates makes them selectable again
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application blacks out the 20th day of the month
      Then 1 date is disabled
      When the application clears blackout dates
      Then 0 dates are disabled
      When the user selects "January 20, 2026" in the calendar grid
      Then the selected date is "2026-01-20"

  Rule: Other views support keyboard navigation

    Scenario Outline: Keyboard navigation moves between months
      Given a calendar starting at "2026-06-15" with start view "year"
      When the calendar renders
      And the user focuses the active date
      And the user presses "<key>" in the calendar
      Then the calendar grid focuses "<month>"
      And the active year is <year>

      Examples:
        | key          | month    | year |
        | ArrowLeft    | May      | 2026 |
        | ArrowRight   | July     | 2026 |
        | ArrowUp      | February | 2026 |
        | ArrowDown    | October  | 2026 |
        | Home         | January  | 2026 |
        | End          | December | 2026 |
        | PageUp       | June     | 2025 |
        | PageDown     | June     | 2027 |
        | Alt+PageUp   | June     | 2016 |
        | Alt+PageDown | June     | 2036 |

    Scenario Outline: Keyboard navigation moves between years
      Given a calendar starting at "2026-01-15" with start view "multi-year"
      When the calendar renders
      And the user focuses the active date
      And the user presses "<key>" in the calendar
      Then the calendar grid focuses "<year>"

      Examples:
        | key          | year |
        | ArrowLeft    | 2025 |
        | ArrowRight   | 2027 |
        | ArrowUp      | 2023 |
        | ArrowDown    | 2029 |
        | Home         | 2016 |
        | End          | 2033 |
        | PageUp       | 2008 |
        | PageDown     | 2044 |
        | Alt+PageUp   | 1846 |
        | Alt+PageDown | 2206 |

    Scenario Outline: Keyboard activation chooses a year and month
      Given a calendar starting at "2026-01-15" with start view "multi-year"
      When the calendar renders
      And the user focuses the active date
      And the user presses "<key>" in the calendar
      Then the "Next year" navigation button is visible
      When the user presses "<key>" in the calendar
      Then the calendar shows the period "Jan 2026"

      Examples:
        | key   |
        | Enter |
        | Space |

  Rule: Navigation works with and without animation

    Scenario Outline: Animated navigation reaches the requested month
      Given a calendar starting at "2026-01-15"
      And normal calendar motion is enabled
      When the calendar renders
      And the user activates the "<button>" navigation button
      Then the calendar shows the period "<period>"
      And the calendar has finished sliding

      Examples:
        | button         | period   |
        | Previous month | Dec 2025 |
        | Next month     | Feb 2026 |

  Rule: Other views respect date limits

    Scenario Outline: Dates outside the allowed year are disabled
      Given a calendar starting at "2026-06-15" with dates limited to "2026-04-10" through "2026-08-20"
      And the calendar starts in "<view>" view
      When the calendar renders
      Then the "<previous>" navigation button is disabled
      And the "<next>" navigation button is disabled
      And the calendar grid item "<item>" is disabled
      When the user focuses the active date
      And the user presses "Home" in the calendar
      Then the calendar grid focuses "<first>"
      When the user presses "End" in the calendar
      Then the calendar grid focuses "<last>"

      Examples:
        | view       | previous          | next          | item | first | last   |
        | year       | Previous year     | Next year     | March | April | August |
        | multi-year | Previous 24 years | Next 24 years | 2025 | 2026  | 2026   |

  Rule: Applications can update the calendar after rendering

    Scenario: Changing the selected date updates the displayed period
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application sets the calendar attribute "date" to "2026-03-10"
      Then the selected date is "2026-03-10"
      And the calendar shows the period "Mar 2026"

    Scenario: Changing a range updates its selected end date
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application sets the calendar attribute "range-start" to "2026-02-10"
      Then the selected date is "2026-02-10"
      When the application sets the calendar attribute "range-end" to "2026-02-15"
      Then the selected range is "2026-02-10" through "2026-02-15"
      And the selected date is "2026-02-15"

    Scenario: Changing the start view resets the displayed view
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      And the application sets the calendar attribute "start-view" to "year"
      Then the "Next year" navigation button is visible
      When the application sets the calendar attribute "start-view" to "bogus"
      Then the start view is "month"
      And the "Next month" navigation button is visible

    Scenario: Refreshing today's date updates the current-date indicator
      Given a calendar starting at "2026-01-15"
      And today's date is "2026-01-15"
      When the calendar renders
      Then the calendar marks "January 15, 2026" as today
      When the application refreshes today's date to "2026-01-16"
      Then the calendar marks "January 16, 2026" as today

  Rule: Navigation handles leap years and shorter months

    Scenario Outline: Moving to a shorter month clamps the active day
      Given a calendar starting at "<start>"
      When the calendar renders
      And the user focuses the active date
      And the user presses "<key>" in the calendar
      Then the calendar grid focuses "<date>"

      Examples:
        | start      | key          | date              |
        | 2026-01-31 | PageDown     | February 28, 2026 |
        | 2024-01-31 | PageDown     | February 29, 2024 |
        | 2024-02-29 | Alt+PageDown | February 28, 2025 |
        | 2026-03-31 | PageUp       | February 28, 2026 |

  Rule: The first day of the week follows the browser locale

    Scenario Outline: Weekday headers and dates follow the locale
      Given the browser locale is "<locale>"
      And a calendar starting at "2026-01-15"
      When the calendar renders
      Then the calendar week starts on day <first> with <offset> empty cells before January 1

      Examples:
        | locale | first | offset |
        | en-US  | 0     | 4      |
        | it-IT  | 1     | 3      |
        | ar-AF  | 6     | 5      |

    Scenario: The legacy weekInfo API is supported
      Given the browser locale is "it-IT"
      And the browser provides legacy week information starting on Monday
      And a calendar starting at "2026-01-15"
      When the calendar renders
      Then the calendar week starts on day 1 with 3 empty cells before January 1

    Scenario: Sunday is used when week information is unavailable
      Given the browser locale is "it-IT"
      And the browser does not provide locale week information
      And a calendar starting at "2026-01-15"
      When the calendar renders
      Then the calendar week starts on day 0 with 4 empty cells before January 1

  Rule: Calendars follow inherited language changes

    Scenario: The week layout updates when the inherited language changes
      Given the browser locale is "en-US"
      And a calendar has an empty language ancestor
      Then the calendar week starts on day 0 with 4 empty cells before January 1
      When the shared calendar language becomes "de-DE"
      Then the first calendar shows its period in "de-DE"
      And the calendar week starts on day 1 with 3 empty cells before January 1

    Scenario: A nearer language overrides a shared ancestor and can be removed
      Given two calendars share an English language ancestor
      Then both calendars show their period in "en-US"
      When the first calendar's parent language becomes "de-DE"
      Then the first calendar shows its period in "de-DE"
      And the second calendar shows its period in "en-US"
      When the shared calendar language becomes "fr-FR"
      Then the first calendar shows its period in "de-DE"
      And the second calendar shows its period in "fr-FR"
      When the first calendar's parent language is removed
      Then both calendars show their period in "fr-FR"

    Scenario: Disconnecting one calendar preserves a pending language change
      Given two calendars share an English language ancestor
      When the shared calendar language becomes French and the first calendar disconnects
      Then the first calendar shows its period in "fr-FR"

    Scenario: A calendar follows language across a shadow root and reparenting
      Given a calendar inside a shadow root with an English ancestor
      Then the first calendar shows its period in "en-US"
      When the shared calendar language becomes "de-DE"
      Then the first calendar shows its period in "de-DE"
      When the calendar's shadow host moves to a French ancestor
      Then the first calendar shows its period in "fr-FR"

    Scenario: Empty and invalid languages use the browser language
      Given the browser locale is "en-US"
      And a calendar has an empty language ancestor
      Then the first calendar shows its period in "en-US"
      When the browser locale changes to "de-DE"
      Then the first calendar shows its period in "de-DE"
      When the shared calendar language becomes "invalid_language"
      Then the first calendar shows its period in "de-DE"
      When the shared calendar language becomes "th-TH"
      Then the first calendar shows its period in "th-TH"

  Rule: Calendar grids adapt to available space

    Scenario: Calendar width follows the available space and preferred cell size
      Given a calendar starting at "2026-01-15"
      When the calendar renders
      Then the calendar is 352 pixels wide
      And the calendar grid fits without overlapping date touch targets
      When the calendar is limited to 280 pixels
      Then the calendar is 280 pixels wide
      And the calendar grid fits without overlapping date touch targets
      When the user selects the edge of "January 20, 2026" in the calendar grid
      Then the selected date is "2026-01-20"
      When the user activates the "Jan 2026" navigation button
      Then the calendar grid fits within the calendar
      When the user selects "2026" in the calendar grid
      Then the calendar grid fits within the calendar
      When the calendar uses a preferred day cell size of 42 pixels without a width limit
      Then the calendar is 310 pixels wide
      And the calendar grid fits within the calendar

    Scenario Outline: Month and year items have independently configurable sizes
      Given a calendar starting at "2026-01-15" with start view "<view>"
      When the calendar renders
      And the calendar <kind> items are sized 45 by 64 pixels
      Then the calendar <kind> items are 45 by 64 pixels
      And the calendar grid fits within its body

      Examples:
        | view       | kind  |
        | year       | month |
        | multi-year | year  |

    Scenario: A six-week month fits with enlarged text
      Given a calendar starting at "2026-05-15"
      When the calendar renders
      And the calendar is limited to 304 pixels with 32 pixel root text
      Then the calendar grid fits within its body
      When the user selects "May 31, 2026" in the calendar grid
      Then the selected date is "2026-05-31"
