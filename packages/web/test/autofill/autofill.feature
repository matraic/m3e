Feature: Autofill
  Autofill monitors report changes to browser autofill state.

  Scenario: An autofill monitor reports the start and end of autofill
    Given an input with an autofill monitor
    When the autofill fixture renders
    And the application observes autofill events
    And the browser autofills the monitored input
    Then the monitor reports that the input is autofilled
    When the browser clears the monitored input's autofill state
    Then the monitor reports that the input is no longer autofilled

  Scenario: Multiple monitors can observe the same input independently
    Given an input with two autofill monitors
    When the autofill fixture renders
    And the application observes autofill events
    And the first autofill monitor is removed
    And the browser autofills the monitored input
    Then the remaining monitor reports that the input is autofilled
    When the remaining autofill monitor is removed
    Then the input is no longer monitored

  Scenario: An autofill monitor can observe a textarea
    Given a textarea with an autofill monitor
    When the autofill fixture renders
    And the application observes autofill events
    And the browser autofills the monitored input
    Then the monitor reports that the input is autofilled
    When the browser clears the monitored input's autofill state
    Then the monitor reports that the input is no longer autofilled

  Scenario: A monitor can be reassigned to another input
    Given an input with an autofill monitor and another input
    When the autofill fixture renders
    And the application observes autofill events
    And the monitor is reassigned to the other input
    And the browser autofills the other input
    Then the monitor reports that the input is autofilled
    And the original input is no longer monitored

  Scenario: A monitor can attach directly to another input
    Given an input with an autofill monitor and another input
    When the autofill fixture renders
    And the application observes autofill events
    And the browser autofills the monitored input
    Then the monitor reports that the input is autofilled
    When the monitor attaches directly to the other input
    Then the monitor resets its autofill state without an event
    When the browser autofills the other input
    Then the monitor reports autofill for both inputs
    And the original input is no longer monitored

  Scenario Outline: An unsupported target cannot replace a monitored input
    Given an input with an autofill monitor
    When the autofill fixture renders
    And the application observes autofill events
    Then attaching a "<target>" to the monitor is rejected
    When the browser autofills the monitored input
    Then the monitor reports that the input is autofilled

    Examples:
      | target       |
      | select       |
      | m3e-textarea |

  Scenario: A detached input cannot replace a monitored input
    Given an input with an autofill monitor
    When the autofill fixture renders
    And the application observes autofill events
    Then attaching a detached input to the monitor is rejected
    When the browser autofills the monitored input
    Then the monitor reports that the input is autofilled

  Scenario: A monitor resumes after reconnection
    Given an input with an autofill monitor
    When the autofill fixture renders
    And the application observes autofill events
    And the autofill monitor is disconnected and reconnected
    And the browser autofills the monitored input
    Then the monitor reports that the input is autofilled

  Scenario: Autofill updates a form field label without an input event
    Given a form field with a monitored input
    When the autofill fixture renders
    And the browser autofills the form field input without an input event
    Then the form field label floats

