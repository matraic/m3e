Feature: Menu gaps
  Gaps visually separate actions without changing menu keyboard behavior.

  Scenario: A gap separates surfaces while keyboard navigation crosses it
    Given a menu with a gap between actions
    When the gap menu renders and opens
    Then the gap separates two menu surfaces
    And the actions next to the gap have menu-edge shapes
    When the user presses ArrowDown in the gap menu
    Then the next gap menu action is focused

  Scenario: A gap becomes a divider when the menu cannot fit
    Given a menu with a gap between actions
    When the gap menu renders and opens
    And the menu height is limited to 60 pixels
    Then the gap appears as a divider in a scrolling menu
    And the actions next to the divider have ordinary interior shapes
    When the menu height is limited to 282 pixels
    Then the gap separates two menu surfaces
    And the actions next to the gap have menu-edge shapes

  Scenario: The divider remains stable when its shorter layout fits
    Given a menu with a gap between actions
    When the gap menu renders and opens
    And the gap is enlarged and the height is limited just below its preferred height
    Then the divider remains visible even though its layout fits

  Scenario: Multiple gaps update item shapes when a gap is hidden
    Given a vibrant menu with grouped actions and two gaps
    When the gap menu renders and opens
    Then the menu has three vibrant surfaces
    When the first gap is hidden
    Then the menu has two vibrant surfaces with the remaining gap's edge shapes

  Scenario: Gap-edge shapes respond to menu activation
    Given a menu with a gap between actions
    When the gap menu renders and opens
    Then the actions next to the gap have menu-edge shapes
    When another menu becomes active
    Then the gap-edge shapes use the inactive menu shape

  Scenario: Items added to a group remain keyboard accessible
    Given a vibrant menu with grouped actions and two gaps
    When the gap menu renders and opens
    And an action is added to the second group
    And the user presses ArrowDown twice in the gap menu
    Then the added gap menu action is focused

  Scenario: Gap layout continues to respond after the menu is moved
    Given a menu with a gap between actions
    When the gap menu renders and opens
    And the closed gap menu is moved and reopened
    Then the gap separates two menu surfaces
    When the menu height is limited to 60 pixels
    Then the gap appears as a divider in a scrolling menu
    When the only gap is hidden
    Then the menu returns to a single surface
