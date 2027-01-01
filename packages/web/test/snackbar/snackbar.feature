Feature: Snackbar
  Snackbars announce brief updates and provide optional actions and dismissal.

  Scenario: Dismiss labels use registered translations unless explicitly overridden
    Given a French dismissible snackbar
    When the localized snackbar renders
    Then the snackbar close button "Close" uses language "en"
    When French snackbar translations are registered
    Then the snackbar close button "Fermer" uses language "fr"
    When the snackbar close label is overridden
    Then the snackbar close button "Dismiss" has no explicit language
    When the snackbar close label override is removed
    Then the snackbar close button "Fermer" uses language "fr"

  Rule: Declarative snackbars reflect their visibility and accessibility state

    Scenario: A snackbar is hidden until opened
      Given a closed snackbar
      When the snackbar renders
      Then the snackbar is hidden

    Scenario: An open snackbar is visible and announced politely
      Given an open snackbar with no timeout
      When the snackbar renders
      Then the snackbar is visible and announced politely

    Scenario: Removing the open attribute closes the snackbar
      Given an open snackbar with no timeout
      When the snackbar renders
      And the application removes the snackbar open attribute
      Then the snackbar is hidden

    Scenario: A snackbar closes automatically after its duration
      Given an open snackbar with a 300 millisecond duration
      When the snackbar renders
      Then the snackbar is hidden and no longer open

    Scenario: A zero duration keeps the snackbar open
      Given an open snackbar with no timeout
      When the snackbar renders
      And 500 milliseconds pass
      Then the snackbar is visible

    Scenario: Opening and closing dispatch toggle events
      Given a closed snackbar with no timeout
      When the snackbar renders and records toggle events
      And the application opens and closes the snackbar
      Then the snackbar toggle events are "open" and "closed"

    Scenario: Opening another snackbar closes the current one
      Given two snackbars with no timeout
      When the first snackbar renders open
      And the application opens the second snackbar
      Then the second snackbar is visible
      And the first snackbar is hidden

  Rule: Actions and close controls are optional and have independent effects

    Scenario: Only a snackbar with an action shows an action button
      Given plain and actionable snackbars
      When the snackbars render
      Then only the actionable snackbar has an action button

    Scenario: Clicking the action closes the snackbar and records the action
      Given an actionable open snackbar with no timeout
      When the snackbar renders
      And the user clicks the action button
      Then the snackbar is hidden and the action was taken

    Scenario: Only a dismissible snackbar shows a close button
      Given plain and dismissible snackbars
      When the snackbars render
      Then only the dismissible snackbar has a close button

    Scenario: Clicking the close button does not take the action
      Given an actionable dismissible snackbar with no timeout
      When the snackbar renders
      And the user clicks the close button
      Then the snackbar is hidden and the action was not taken

    Scenario: A custom close label names the close button
      Given a dismissible snackbar with close label "Dismiss"
      When the snackbar renders
      Then the close button is named "Dismiss"

    Scenario: The default close label is accessible
      Given a dismissible snackbar with no timeout
      When the snackbar renders
      Then the close button is named "Close"

  Rule: Snackbars adapt to available space

    Scenario: A short action stays beside the message
      Given a 320 pixel viewport and an actionable dismissible snackbar with no timeout
      When the snackbar renders
      Then the snackbar fits the viewport and its content is not clipped
      And the snackbar action is beside the message

    Scenario: A message that needs two lines remains readable
      Given a 320 pixel viewport and a snackbar with a longer message
      When the snackbar renders
      Then the snackbar fits the viewport and its content is not clipped
      And the snackbar action is below the message
      And the stacked snackbar uses Material spacing and typography

    Scenario Outline: Long actions and dismissal remain usable with enlarged text
      Given a 320 pixel viewport and a snackbar with enlarged text and a long action
      When the snackbar renders
      Then the snackbar fits the viewport and its content is not clipped
      And the snackbar action is below the message
      When the user clicks the snackbar button "<button>"
      Then the snackbar is hidden and the action was <result>

      Examples:
        | button                 | result    |
        | View all notifications | taken     |
        | Close                  | not taken |

    Scenario: The snackbar reflows and stays anchored when its content and viewport change
      Given a 320 pixel viewport and an actionable dismissible snackbar with no timeout
      When the snackbar renders
      And the snackbar action changes to "View all notifications"
      Then the snackbar fits the viewport and its content is not clipped
      And the snackbar action is below the message
      When the viewport is widened to 800 pixels
      Then the snackbar fits the viewport and its content is not clipped
      And the snackbar action is beside the message

    Scenario Outline: Placement adapts to viewport width and direction
      Given a <width> pixel "<direction>" viewport and a "<placement>" snackbar
      When the snackbar renders
      Then the snackbar horizontal bounds are <left> to <right> pixels

      Examples:
        | width | direction | placement  | left | right |
        | 400   | ltr       | center     | 24   | 376   |
        | 599   | ltr       | start      | 24   | 575   |
        | 600   | ltr       | center     | 128  | 472   |
        | 600   | ltr       | start      | 24   | 368   |
        | 1000  | rtl       | start      | 632  | 976   |
        | 1000  | ltr       | fill       | 24   | 976   |
        | 1000  | rtl       | fill       | 24   | 976   |

    Scenario Outline: A custom horizontal inset controls placement
      Given a <width> pixel "<direction>" viewport and a "<placement>" snackbar with a 40 pixel horizontal inset
      When the snackbar renders
      Then the snackbar horizontal bounds are <left> to <right> pixels

      Examples:
        | width | direction | placement | left | right |
        | 400   | ltr       | center    | 40   | 360   |
        | 1000  | ltr       | start     | 40   | 384   |
        | 1000  | rtl       | start     | 616  | 960   |
        | 1000  | ltr       | fill      | 40   | 960   |

    Scenario: The horizontal inset defaults to the spacing token
      Given a fill snackbar with a 40 pixel spacing token in a 1000 pixel viewport
      When the snackbar renders
      Then the snackbar horizontal bounds are 40 to 960 pixels

    Scenario: Placement defaults to center without reflecting the default attribute
      Given an open snackbar with no timeout
      When the snackbar renders
      Then the snackbar uses the default placement without an attribute
      When the snackbar placement changes to "start"
      And the snackbar placement attribute is removed
      Then the snackbar uses the default placement without an attribute

    Scenario: Placement updates as the viewport and property change
      Given a 400 pixel "ltr" viewport and a "start" snackbar
      When the snackbar renders
      Then the snackbar horizontal bounds are 24 to 376 pixels
      When the viewport is widened to 800 pixels
      Then the snackbar horizontal bounds are 24 to 368 pixels
      When the snackbar placement changes to "center"
      Then the snackbar horizontal bounds are 228 to 572 pixels
      When the snackbar placement changes to "invalid"
      Then the snackbar placement resets to "center"
      And the snackbar horizontal bounds are 228 to 572 pixels
      When the snackbar placement changes to "fill"
      Then the snackbar horizontal bounds are 24 to 776 pixels
      When the snackbar placement changes to "center"
      Then the snackbar horizontal bounds are 228 to 572 pixels

    Scenario: Compact sizing respects a custom maximum width
      Given a 400 pixel "ltr" viewport and a "center" snackbar with a custom maximum width
      When the snackbar renders
      Then the snackbar horizontal bounds are 25 to 375 pixels

    Scenario: Full-width placement respects a custom maximum width
      Given a full-width snackbar with a custom maximum width in a 1000 pixel viewport
      When the snackbar renders
      Then the snackbar horizontal bounds are 250 to 750 pixels

    Scenario: A full-width snackbar remains usable with enlarged text
      Given a full-width snackbar with enlarged text in a 1000 pixel viewport
      When the snackbar renders
      Then the snackbar horizontal bounds are 24 to 976 pixels
      And the snackbar fits the viewport and its content is not clipped
      When the user clicks the snackbar button "View all notifications"
      Then the snackbar is hidden and the action was taken

  Rule: The global service creates and dismisses snackbars

    Scenario: The snackbar service is available globally
      Given an empty snackbar page
      When the snackbar page renders
      Then the global snackbar service is available

    Scenario: The service displays a message and removes it after closing
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a snackbar saying "File deleted" with a 300 millisecond duration
      Then the service snackbar says "File deleted"
      And the service snackbar is removed after it closes

    Scenario: The service honors a zero duration option
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a snackbar saying "File deleted" with no timeout
      And 500 milliseconds pass
      Then the service snackbar says "File deleted"

    Scenario: The service applies placement
      Given an empty snackbar page in a 1000 pixel viewport
      When the snackbar page renders
      And the service opens a start-aligned snackbar
      Then the snackbar horizontal bounds are 24 to 368 pixels
      And the snackbar has placement "start"

    Scenario: The service displays a full-width snackbar with a trailing action
      Given an empty snackbar page in a 1000 pixel viewport
      When the snackbar page renders
      And the service opens a full-width snackbar with an action
      Then the snackbar horizontal bounds are 24 to 976 pixels
      And the snackbar has placement "fill"
      And the action is 16 pixels from the trailing edge
      When the user clicks the action button
      Then the service snackbar is removed

    Scenario: The service invokes an action callback when its action is clicked
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a snackbar with an action callback
      And the user clicks the action button
      Then the service snackbar is removed
      And the service action callback ran once

    Scenario: Dismissing a service snackbar does not invoke its action callback
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a dismissible snackbar with an action callback
      And the user clicks the close button
      Then the service snackbar is removed
      And the service action callback did not run

    Scenario: The service supports a dismissible-only overload
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a dismissible snackbar without an action
      Then the close button is named "Close"

    Scenario: The service supports an action and dismissible overload
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens an actionable dismissible snackbar
      Then the action and close buttons are visible

    Scenario: The service applies a custom close label
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a dismissible snackbar with close label "Dismiss"
      Then the close button is named "Dismiss"

    Scenario: The service preserves an empty close label override
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a dismissible snackbar with close label ""
      Then the close button is named ""

    Scenario: Dismissing the current snackbar closes it
      Given an empty snackbar page
      When the snackbar page renders
      And the service opens a snackbar saying "File deleted" with no timeout
      And the service dismisses the current snackbar
      Then the service snackbar is removed

    Scenario: Dismissing with no current snackbar does nothing
      Given an empty snackbar page
      When the snackbar page renders
      And the service dismisses the current snackbar
      Then no service snackbar exists

    Scenario: Service dismissal clears the declarative open state
      Given an open snackbar with no timeout
      When the snackbar renders
      And the service dismisses the current snackbar
      Then the snackbar is hidden and no longer open

    Scenario: Reduced motion removes a service snackbar without waiting for a transition
      Given an empty snackbar page with reduced motion
      When the snackbar page renders
      And the service opens a snackbar saying "File deleted" with no timeout
      And the service dismisses the current snackbar
      Then the service snackbar is removed
