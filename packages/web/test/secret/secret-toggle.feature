Feature: Secret toggle
  Secret actions connect external buttons to concealed content.

  Scenario Outline: The action toggles its secret and synchronizes the button
    Given secret action controls using a <type> button
    When the secret renders
    Then the first secret action reflects a closed secret
    When the user activates the first secret action with the keyboard
    Then the first secret action reflects an open secret
    And the first secret action button retains focus
    When the user activates the first secret action with the keyboard
    Then the first secret action reflects a closed secret

    Examples:
      | type       |
      | toggleable |
      | plain      |

  Scenario: Actions follow programmatic changes and exclusive groups
    Given secret action controls using a toggleable button
    When the secret renders
    And the application reveals secret "first" using property
    Then the first secret action reflects an open secret
    When the user activates the second secret action
    Then the first secret action reflects a closed secret
    And the second secret action reflects an open secret

  Scenario: Retargeting removes the old association
    Given secret action controls using a toggleable button
    When the secret renders
    And the application retargets the first secret action
    Then the first secret action controls the second secret
    When the user activates the first secret action with the keyboard
    Then the first secret action reflects an open secret
    When the application reveals secret "first" using property
    Then the first secret action reflects a closed secret
    When the application conceals the first action's previous target
    Then the first secret action reflects a closed secret

  Scenario: Removing the action preserves unrelated control references
    Given secret action controls using a toggleable button
    When the secret renders
    And the application removes the first secret action
    Then the first secret action button only controls the help text

  Scenario Outline: Deferred opening keeps the button closed until data arrives
    Given secret action controls using a <type> button
    When the secret renders
    And the application defers the first secret action's opening
    And the user activates the first secret action with the keyboard
    Then the first secret action reflects a closed secret
    And the first secret action button retains focus
    And the secret data request count is 1
    When the user activates the first secret action with the keyboard
    Then the first secret action reflects a closed secret
    And the secret data request count is 1
    When the application completes the secret data request
    Then the first secret action reflects an open secret
    When the user activates the first secret action with the keyboard
    Then the first secret action reflects a closed secret

    Examples:
      | type       |
      | toggleable |
      | plain      |

  Scenario: Failed loading leaves the secret closed and allows retry
    Given secret action controls using a toggleable button
    When the secret renders
    And the application defers the first secret action's opening
    And the user activates the first secret action with the keyboard
    And the application fails the secret data request
    Then the first secret action reflects a closed secret
    When the user activates the first secret action with the keyboard
    Then the secret data request count is 2
    When the application completes the secret data request
    Then the first secret action reflects an open secret
