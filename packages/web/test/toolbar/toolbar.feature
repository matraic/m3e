Feature: Toolbar
  A toolbar presents named actions in a keyboard-navigable group.

  Rule: The toolbar exposes its appearance and orientation

    Scenario: A toolbar has an accessible role and standard defaults
      Given a toolbar with three actions
      When the toolbar renders
      Then the toolbar is visible with role "toolbar"
      And the toolbar defaults to standard, square, and not elevated

    Scenario: Changing orientation updates its accessible state
      Given a toolbar with three actions
      When the toolbar renders
      And the application sets the toolbar vertical
      Then the toolbar exposes vertical orientation
      When the application sets the toolbar horizontal
      Then the toolbar does not expose vertical orientation

    Scenario: Variant, shape, and elevation are reflected
      Given a toolbar with attributes 'variant="vibrant" shape="rounded" elevated'
      When the toolbar renders
      Then the toolbar reflects its vibrant rounded elevated appearance

    Scenario: Elevation changes the elevation level
      Given a toolbar with three actions
      When the toolbar renders
      Then the toolbar elevation level is "0"
      When the application elevates the toolbar
      Then the toolbar elevation level is "3"

    Scenario: Invalid appearance values fall back to defaults
      Given a toolbar with attributes 'variant="x" shape="x"'
      When the toolbar renders
      Then the toolbar reflects its default variant and shape

    Scenario: A toolbar exposes its accessible name and actions
      Given a toolbar named "Editing" with three actions
      When the toolbar renders
      Then the toolbar is named "Editing"
      And the toolbar exposes the actions "One, Two, Three"

  Rule: Keyboard and pointer navigation maintain one tab stop

    Scenario: Only the first item is initially in the tab order
      Given a toolbar with three actions
      When the toolbar renders
      Then toolbar action tab indexes are "0, -1, -1"

    Scenario: Arrow keys, Home, and End move focus
      Given a toolbar with three actions
      When the toolbar renders
      And the user focuses toolbar action "One"
      And the user presses "ArrowRight" in the toolbar
      Then toolbar action "Two" is focused
      And toolbar action tab indexes are "-1, 0, -1"
      When the user presses "End" in the toolbar
      Then toolbar action "Three" is focused
      When the user presses "Home" in the toolbar
      Then toolbar action "One" is focused

    Scenario: Arrow keys wrap at the ends
      Given a toolbar with three actions
      When the toolbar renders
      And the user focuses toolbar action "One"
      And the user presses "ArrowLeft" in the toolbar
      Then toolbar action "Three" is focused
      When the user presses "ArrowRight" in the toolbar
      Then toolbar action "One" is focused

    Scenario Outline: Vertical arrows keep their direction in either writing direction
      Given a vertical toolbar with direction "<direction>"
      When the toolbar renders
      And the user focuses toolbar action "One"
      And the user presses "ArrowDown" in the toolbar
      Then toolbar action "Two" is focused
      When the user presses "ArrowUp" in the toolbar
      Then toolbar action "One" is focused

      Examples:
        | direction |
        | ltr       |
        | rtl       |

    Scenario: Horizontal arrows reverse in right-to-left
      Given a toolbar with direction "rtl"
      When the toolbar renders
      And the user focuses toolbar action "One"
      And the user presses "ArrowLeft" in the toolbar
      Then toolbar action "Two" is focused
      When the user presses "ArrowRight" in the toolbar
      Then toolbar action "One" is focused

    Scenario: Horizontal navigation follows a changing local direction
      Given a toolbar with three actions
      When the toolbar renders
      And the surrounding toolbar direction changes to "rtl"
      And the user focuses toolbar action "One"
      And the user presses "ArrowLeft" in the toolbar
      Then toolbar action "Two" is focused
      When the surrounding toolbar direction changes to "ltr"
      And the user presses "ArrowLeft" in the toolbar
      Then toolbar action "One" is focused

    Scenario: Clicking an action makes it the tab stop
      Given a toolbar with three actions
      When the toolbar renders
      And the user clicks toolbar action "Three"
      Then toolbar action tab indexes are "-1, -1, 0"

    Scenario: The first enabled action is the initial tab stop
      Given a toolbar with its first action disabled
      When the toolbar renders
      Then toolbar action "Two" is a tab stop
      And toolbar action "One" is disabled

    Scenario: Keyboard navigation skips a disabled action
      Given a toolbar with its second action disabled
      When the toolbar renders
      And the user focuses toolbar action "One"
      And the user presses "ArrowRight" in the toolbar
      Then toolbar action "Three" is focused
      And toolbar action "Two" is disabled

    Scenario: Newly added actions join keyboard navigation
      Given a toolbar with three actions
      When the toolbar renders
      And the application adds toolbar action "Four"
      Then toolbar action tab indexes are "0, -1, -1, -1"
      When the user clicks toolbar action "Three"
      And the user presses "ArrowRight" in the toolbar
      Then toolbar action "Four" is focused

  Rule: Reconnected toolbars remain keyboard accessible

    Scenario: Reconnecting preserves keyboard navigation and responds to direction changes
      Given a toolbar with three actions
      When the toolbar renders
      And the user clicks toolbar action "Two"
      And the application reconnects the toolbar
      And the application changes toolbar direction to "rtl"
      And the user focuses toolbar action "Two"
      And the user presses "ArrowLeft" in the toolbar
      Then toolbar action "Three" is focused
      And toolbar action tab indexes are "-1, -1, 0"

  Rule: An exit-always toolbar leaves and returns as its scroll container scrolls
    The toolbar floats near the bottom of a frame that clips it and is attached to a scroll container with `for`.

    Scenario: A toolbar without a scroll behavior stays in place
      Given a floating toolbar attached to a scroll container without a scroll behavior
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 40 pixels without the scroll ending
      Then the toolbar has moved 0 pixels toward the "bottom" edge
      And the toolbar has no "scroll-behavior" attribute

    Scenario: The toolbar follows the distance scrolled in both directions
      Given a floating toolbar in "exit-always" mode
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 20 pixels without the scroll ending
      Then the toolbar has moved 20 pixels toward the "bottom" edge
      When the user scrolls the toolbar's container up by 8 pixels without the scroll ending
      Then the toolbar has moved 12 pixels toward the "bottom" edge

    Scenario: The toolbar returns as soon as the user scrolls up, far from the top
      Given a floating toolbar in "exit-always" mode
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 600 pixels without the scroll ending
      Then the toolbar is fully outside its container past the "bottom" edge
      And the toolbar is inert
      When the user scrolls the toolbar's container up by 30 pixels without the scroll ending
      Then the toolbar is 30 pixels short of its exit distance toward the "bottom" edge
      When the user scrolls the toolbar's container up by 300 pixels without the scroll ending
      Then the toolbar has moved 0 pixels toward the "bottom" edge
      And the toolbar is not inert

    Scenario Outline: The toolbar exits toward the chosen edge
      Given a floating toolbar in "exit-always" mode exiting toward "<direction>" in a "<dir>" document
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 600 pixels without the scroll ending
      Then the toolbar is fully outside its container past the "<edge>" edge

      Examples:
        | direction | dir | edge   |
        | bottom    | ltr | bottom |
        | top       | ltr | top    |
        | start     | ltr | left   |
        | end       | ltr | right  |
        | start     | rtl | right  |
        | end       | rtl | left   |

    Scenario: Invalid scroll values fall back to defaults
      Given a floating toolbar with attributes 'scroll-behavior="x" exit-direction="x"'
      When the floating toolbar renders
      Then the toolbar scroll behavior is "none" and its exit direction is "bottom"
      When the user scrolls the toolbar's container down by 40 pixels without the scroll ending
      Then the toolbar has moved 0 pixels toward the "bottom" edge

    Scenario: Removing the scroll behavior restores the toolbar
      Given a floating toolbar in "exit-always" mode
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 600 pixels without the scroll ending
      And the application sets the toolbar scroll behavior to "none"
      Then the toolbar has moved 0 pixels toward the "bottom" edge
      And the toolbar is not inert

    Scenario: The toolbar keeps an inert state set by the application
      Given a floating toolbar in "exit-always" mode
      When the floating toolbar renders
      And the application makes the toolbar inert
      And the user scrolls the toolbar's container down by 600 pixels without the scroll ending
      And the user scrolls the toolbar's container up by 600 pixels without the scroll ending
      Then the toolbar has moved 0 pixels toward the "bottom" edge
      And the toolbar is inert

  Rule: A partly exited toolbar settles when scrolling ends

    Scenario Outline: The toolbar settles toward the nearer side
      Given a floating toolbar in "exit-always" mode in a browser that supports "scrollend"
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by <percent>% of its exit distance and scrolling ends
      Then the toolbar settles <state>

      Examples:
        | percent | state                       |
        | 30      | in its resting place        |
        | 70      | fully outside its container |

    Scenario: A settle starts from where the toolbar is on screen
      Given a floating toolbar in "exit-always" mode in a browser that supports "scrollend"
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 70% of its exit distance and the settle is paused at its start
      Then the toolbar has moved 70% of its exit distance toward the "bottom" edge

    Scenario: Scrolling during a settle continues from where the toolbar is on screen
      Given a floating toolbar in "exit-always" mode in a browser that supports "scrollend"
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 70% of its exit distance and the settle is paused half way
      And the user scrolls the toolbar's container up by 10 pixels without the scroll ending
      Then the toolbar is 10 pixels closer to its resting place than where the settle was paused

    Scenario: The toolbar settles with the default effects spring
      Given a floating toolbar in "exit-always" mode in a browser that supports "scrollend"
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 70% of its exit distance and scrolling ends
      Then the toolbar settles using the "--md-sys-motion-spring-default-effects" token

    Scenario Outline: The toolbar settles without motion when the user prefers <preference>
      Given the user prefers <preference> while using the toolbar
      And a floating toolbar in "exit-always" mode in a browser that supports "scrollend"
      When the floating toolbar renders
      And the user scrolls the toolbar's container down by 70% of its exit distance and scrolling ends
      Then the toolbar is fully outside its container past the "bottom" edge without an animation

      Examples:
        | preference     |
        | reduced motion |
        | forced colors  |
