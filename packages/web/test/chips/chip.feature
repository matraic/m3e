Feature: Chips and chip sets
  Non-interactive chips display discrete values and can be grouped horizontally or vertically.

  Scenario: A chip displays its label and decorative icons
    Given a chip labeled Design with leading and trailing icons
    When the base chips render
    Then the Design chip and both icons are visible
    And the base chip value is "Design"

  Scenario: Appearance variants fall back to outlined for unknown values
    Given base chips with elevated, outlined, and unknown variants
    When the base chips render
    Then the base chips use elevated, outlined, and outlined variants

  Scenario: A chip set arranges its chips vertically
    Given a vertical base chip set
    When the base chips render
    Then the base chip set has two chips and vertical orientation

  Scenario: Chip values are ready for explicit, derived, and empty values
    Given base chips with explicit, derived, and empty values
    When the base chips render
    Then each chip value is available after its value is ready

  Scenario: Changing the label updates the implicit chip value
    Given a chip labeled Design with leading and trailing icons
    When the base chips render
    And the application replaces the base chip label with "Motion"
    Then the base chip value is "Motion"
    When the application sets the base chip value to "topic"
    And the application replaces the base chip label with "Accessibility"
    Then the base chip value is "topic"

  Scenario: Mutating nested label text updates the implicit value
    Given a chip labeled Design with leading and trailing icons
    When the base chips render
    And the application changes the nested base chip text to "Motion"
    Then the base chip value is "Motion"

  Scenario: Decorative icons do not create interactive controls
    Given a base chip followed by a focusable button
    When the base chips render
    Then the base chip has no keyboard tab stop
    When the user tabs past the base chip
    Then the following button has focus

  Scenario: Moving a chip set preserves its content and layout
    Given a vertical base chip set
    When the base chips render
    And the application moves the base chip set to a new parent
    Then the base chip set is in the new parent
    And the base chip set has two chips and vertical orientation
    When the application appends a base chip labeled "Motion"
    Then the base chip set contains three chips

  Scenario: Chip appearances can be changed and invalid values fall back to expressive
    Given each chip type with an icon and distinct theme colors
    When the base chips render
    Then every chip uses expressive shape, spacing, and icon color
    When the application changes every chip to the baseline appearance
    Then every chip uses baseline shape, spacing, and icon color
    When the application assigns an invalid chip appearance
    Then every chip falls back to the expressive appearance

  Scenario: Expressive shapes respond to selection, avatars, and custom shapes
    Given expressive filter and input chips
    When the base chips render
    Then the filter and input chips have unselected expressive shapes
    When the filter chip is selected and an avatar is added to the input chip
    Then the filter and input chips have fully rounded shapes
    When the application customizes their container shape
    Then both chips use the custom shape
    When the application customizes their selected, avatar, and pressed shapes
    Then state-specific shapes override the container shape
    When the application switches them to baseline
    Then both chips retain the custom shape

  Scenario: Filter selection and press morph smoothly
    Given an expressive filter chip with a linear shape transition
    When the base chips render
    Then selecting, deselecting, and pressing the filter chip morphs its shape

  Scenario: Interactive expressive chips respond to pointer and keyboard presses
    Given expressive and baseline interactive chips
    When the base chips render
    Then pointer and keyboard presses change only enabled expressive chip shapes

  Scenario: Leading icons and avatars use independent padding
    Given filter chips with and without icons and an input chip with an avatar and an icon
    When the base chips render
    Then leading icons and selection indicators use icon padding and avatars use avatar padding
    When the application customizes chip spacing and padding
    Then custom spacing and padding preserve label alignment and avatar precedence
