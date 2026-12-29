Feature: Expandable list items
  Expandable list items reveal nested items and communicate their expanded state.

  Rule: Segmented expandable groups adapt their corners to their contents

    Scenario Outline: An expanded segmented group applies outer corners in <direction>

      Given a segmented action list with an expandable group in "<direction>"
      When the expandable list fixture renders
      Then the collapsed group has no outer corners
      When the group expands
      Then the header and nested items use the expanded outer corners
      When the application changes segmented outer corner families
      Then the expanded group follows the custom corner families
      When the group collapses
      Then the header returns to the collapsed shape

      Examples:
        | direction |
        | ltr       |
        | rtl       |

    Scenario: Nested items added and removed after the group renders update the outer corners

      Given an expanded segmented group with an empty items container
      When the expandable list fixture renders
      And nested actions are added to the group
      Then the last nested action has the outer bottom corners
      When another nested action is added
      Then the new last nested action has the outer bottom corners
      When the last nested action is removed from the group
      Then the previous nested action regains the outer bottom corners
      And the removed action no longer has the group's corner styling

    Scenario: A replaced items container remains monitored after reconnection

      Given an expanded segmented group with an empty items container
      When the expandable list fixture renders
      And the items container is replaced
      Then the replacement action has the outer bottom corners
      When the group is reconnected after its items change
      Then the reconnected group tracks and rounds its last action

  Rule: Expandable items expose and toggle their nested list

    Scenario: An expandable item exposes its nested list and updates expanded state

      Given an expandable item with nested fruit
      When the expandable list fixture renders
      Then the fruit group is collapsed and its nested list is hidden
      And the fruit group controls its labelled nested list
      When the user expands the fruit group
      Then the fruit group is expanded and its nested list is visible
      When the user collapses the fruit group
      Then the fruit group is collapsed and its nested list is hidden

    Scenario: An expandable item's button part exposes keyboard focus styling

      Given an expandable item with a focus hint
      When the expandable list fixture renders
      And the user clicks the expandable item
      Then the expandable item focus hint is hidden
      When the user tabs to the expandable item
      Then the expandable item focus hint is visible
      When the user moves focus away from the expandable item
      Then the expandable item focus hint is hidden

  Rule: Expandable items cooperate with touch gestures

    @expandable-touch
    Scenario: Horizontal swipes reach an ancestor without blocking vertical scrolling

      Given an expandable list in a vertically scrollable touch area
      When the expandable list fixture renders
      And the application observes touch area pointer events
      And the user swipes horizontally on the "plain" list item
      Then the touch area receives "pointerdown,pointerup"
      When the user swipes horizontally on the "header" list item
      Then the touch area receives "pointerdown,pointerup"
      When the application expands the touch list group
      And the touch list group finishes opening
      And the user swipes horizontally on the "nested" list item
      Then the touch area receives "pointerdown,pointerup"
      When the user swipes vertically on the "header" list item
      Then the touch area scrolls vertically

    @expandable-touch
    Scenario: Nested items allow horizontal swipes while opening

      Given an expandable list in a vertically scrollable touch area
      When the expandable list fixture renders
      And the application observes touch area pointer events
      And the application pauses the touch list group while opening
      And the user swipes horizontally on the "nested" list item
      Then the touch area receives "pointerdown,pointerup"

    @expandable-touch
    Scenario Outline: Swiping an expandable list item changes the tab

      Given an expanded list in the first tab panel
      When the expandable list fixture renders
      And the user swipes horizontally on the "<item>" list item
      Then the second tab is selected

      Examples:
        | item   |
        | header |
        | nested |
