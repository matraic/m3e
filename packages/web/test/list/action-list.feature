Feature: Action lists
  Action lists expose interactive list items as buttons or links.

  Rule: Actions retain their semantics and disabled state

    Scenario: An action list contains buttons, links, and disabled actions

      Given an action list with buttons, links, and a disabled action
      When the action list renders
      Then the action list exposes the button and link semantics
      And the disabled action cannot be activated

  Rule: Links respect canceled clicks

    Scenario Outline: A canceled action link does not navigate

      Given an action list with buttons, links, and a disabled action
      When the action list renders
      And the application cancels action link clicks at the "<listener>"
      And the user activates the action link using "<activation>"
      Then the action link click was canceled
      And the action list page fragment remains ""

      Examples:
        | listener | activation   |
        | action   | pointer      |
        | list     | pointer      |
        | action   | Enter        |
        | list     | Space        |
        | list     | programmatic |

    Scenario Outline: An uncanceled action link navigates

      Given an action list with buttons, links, and a disabled action
      When the action list renders
      And the user activates the action link using "<activation>"
      Then the action list page fragment becomes "#details"

      Examples:
        | activation   |
        | pointer      |
        | Enter        |
        | Space        |
        | programmatic |
