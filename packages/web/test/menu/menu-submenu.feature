Feature: Menu submenus
  Nested menus expose their relationships and remain usable through keyboard and DOM changes.

  Rule: Submenu triggers expose and control their nested menu

    Scenario: Activating a submenu action opens it and selecting an action closes the menu hierarchy

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      Then the submenu action exposes collapsed popup semantics
      And the submenu is hidden from the accessibility tree
      When the user opens the root menu
      And the user activates submenu action "Fruits"
      Then the submenu is visible and announced as expanded
      When the user selects submenu action "Apricot"
      Then the menu hierarchy is closed and focus returns to the root trigger

    Scenario: Arrow keys open and close only the submenu

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the user opens the root menu
      And the user focuses submenu action "Fruits"
      When the user presses "ArrowRight" in the submenu parent
      Then the submenu is visible
      When the user focuses submenu action "Apricot"
      And the user presses "ArrowLeft" in the submenu
      Then the submenu is hidden and focus returns to "Fruits"
      And the root menu remains visible

    Scenario Outline: A submenu closed before the hover delay stays closed

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the user opens the root menu
      And the user opens the hovered submenu with "<action>" and closes it with Escape
      Then the submenu stays closed after the hover delay
      And the root menu remains visible

      Examples:
        | action   |
        | click    |
        | keyboard |

    Scenario: Submenu arrows follow local direction changes

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the menu hierarchy's surrounding direction is "rtl"
      And the user opens the root menu
      And the user focuses submenu action "Fruits"
      And the user presses "ArrowLeft" in the submenu parent
      Then the submenu is visible
      When the user focuses submenu action "Apricot"
      And the menu hierarchy's surrounding direction is "ltr"
      And the user presses "ArrowLeft" in the submenu
      Then the submenu is hidden and focus returns to "Fruits"
      And the root menu remains visible

    Scenario: A root menu follows local direction changes

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the root menu trigger is centered for positioning
      And the menu hierarchy's surrounding direction is "rtl"
      And the user opens the root menu
      Then the root menu aligns with the "right" edge of its trigger
      When the menu hierarchy's surrounding direction is "ltr"
      Then the root menu aligns with the "left" edge of its trigger

    Scenario: A root menu positions using its resolved direction

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the root menu trigger is centered for positioning
      And the root menu uses left-to-right CSS direction
      And the menu hierarchy's surrounding direction is "rtl"
      And the user opens the root menu
      Then the root menu aligns with the "right" edge of its trigger
      When the menu hierarchy's surrounding direction is "ltr"
      Then the root menu aligns with the "left" edge of its trigger
      When the menu hierarchy's surrounding direction is "rtl"
      Then the root menu aligns with the "right" edge of its trigger
      And the root menu retains its left-to-right CSS direction

    Scenario: A menu follows a direction change while opening

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the root menu trigger is centered for positioning
      And the application changes the menu direction to "rtl" while opening it
      Then the root menu aligns with the "right" edge of its trigger

    Scenario Outline: An interrupted menu opening stays closed

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the application interrupts the opening menu by "<action>"
      Then the interrupted menu stays closed

      Examples:
        | action        |
        | hiding        |
        | disconnecting |

    Scenario: Open menus reposition when an ancestor or parent menu scrolls

      Given a scrollable menu with a submenu
      When the scrollable menu fixture renders
      And the user opens the root menu
      And the user opens submenu "Fruits"
      Then both open menus follow their scrolling ancestors

    Scenario: A submenu shifts back into a narrow viewport

      Given a narrow menu with a long Fruits submenu
      When the submenu fixture renders
      And the user opens the root menu
      And the user activates submenu action "A fairly long menu item label"
      Then the submenu stays inside the viewport

    Scenario: A submenu aligns with its parent on a scrolled page

      Given a menu with a Fruits submenu on a scrolled page
      When the submenu fixture renders
      And the user scrolls the page to the menu trigger
      And the user opens the root menu
      And the user hovers over submenu action "Fruits"
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset

    Scenario: Hovering between a gapped menu and its submenu preserves its inset

      Given a gapped menu with a Fruits submenu
      When the submenu fixture renders
      And the user opens the root menu
      And the user hovers over submenu action "Fruits"
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset
      When the user hovers over submenu action "Apricot"
      And the user hovers over submenu action "Fruits" again
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset
      When the user hovers over submenu action "Grapes"
      And the user hovers over submenu action "Fruits"
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset

    Scenario: A submenu without gaps preserves the same inset

      Given a menu with a Fruits submenu
      When the submenu fixture renders
      And the user opens the root menu
      And the user hovers over submenu action "Fruits"
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset
      When the user hovers over submenu action "Apricot"
      And the user hovers over submenu action "Fruits" again
      Then the submenu surface aligns with submenu action "Fruits" and its items are inset

    Scenario: A gapped menu hierarchy stays in place while closing

      Given a three-level menu with gaps
      When the animated submenu fixture renders
      And the user opens the root menu
      And the user activates submenu action "Fruits"
      And the user activates submenu action "Apples"
      Then selecting the final action fades the menu surfaces without moving them
      When the user opens the root menu
      Then selecting standalone action "Grapes" scales the menu while it fades

    Scenario: A standalone gapped menu retains its closing animation

      Given a standalone menu with a gap
      When the animated submenu fixture renders
      And the user opens the root menu
      Then selecting standalone action "Apple" scales the menu while it fades

  Rule: Menu behavior survives DOM movement

    Scenario: Moving a closed menu preserves its trigger and actions

      Given a movable menu with enabled and disabled actions
      When the menu movement fixture renders
      And the application moves the closed menu to another parent
      Then the trigger still controls the menu
      When the user opens the moved menu
      Then the moved menu is visible with all accessible actions

    Scenario: Moving an open trigger closes the menu and transfers its semantics

      Given a menu with two trigger buttons
      When the menu movement fixture renders
      And the user opens the first root menu
      Then the root menu is visible
      When the application moves the menu trigger to the second button
      Then the first button no longer announces a menu
      And the second button announces a collapsed menu
      And the root menu is hidden
      When the user opens the root menu from the second button
      Then the second button announces an expanded menu
      And the root menu is visible
