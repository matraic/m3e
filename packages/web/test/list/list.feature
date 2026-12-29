Feature: Lists
  Lists organize content and provide consistent shape families across list items.

  Rule: List item and media shape families resolve independently

    Scenario Outline: List surfaces resolve item and media shape families in <direction>

      Given list surfaces with different item and media families in "<direction>"
      When the list fixture renders
      Then the default item and media surfaces use the expected shape families
      When custom shape families are applied to the list surfaces
      Then each item and media surface uses its configured shape family

      Examples:
        | direction |
        | ltr       |
        | rtl       |

  Rule: Lists expose list semantics and rich item content

    Scenario: A segmented list exposes its items and slotted content

      Given a segmented list with labelled rich items
      When the list fixture renders
      Then the list exposes both items and their slotted content

  Rule: List item line styles follow text rather than control height

    Scenario: Items classify rendered lines with tall inline controls

      Given list items with text and tall inline controls
      When the list fixture renders
      Then the items use the styles for their rendered text lines

    Scenario: Text changes are detected when the content resizes

      Given a list item with a tall inline control and editable text
      When the list fixture renders
      Then the item uses one-line styling
      When the text changes to two lines and the content grows
      Then the item uses two-line styling
      When the text changes back to one line and the content shrinks
      Then the item uses one-line styling

  Rule: Explicit line styles are available without measuring content

    Scenario: Line styles are available immediately for each list item type

      Given an empty list fixture
      When the list fixture renders
      Then explicit line styles apply immediately without text measurement

    Scenario: Changing line styles switches between explicit and automatic detection

      Given a list item with an explicit two-line style
      When the list fixture renders
      Then the explicit two-line style is retained
      When the list item line style is changed to "3"
      Then the explicit three-line style applies immediately
      When the list item line style is changed to "auto"
      Then the actual one-line style is detected
      When the list item line style is changed to "invalid"
      Then the actual one-line style is detected

    Scenario: Explicit line styles allow taller content and survive reconnection

      Given list items with explicit line styles and tall content
      When the list fixture renders
      Then the content is not clipped by the explicit line styles
      When the items are reconnected
      Then the content is not clipped by the explicit line styles

    Scenario: A pending automatic measurement cannot override an explicit style

      Given an empty list fixture
      When the list fixture renders
      Then switching to an explicit style during automatic measurement retains that style

    Scenario: Automatic detection resumes after reconnection

      Given a list item with a tall inline control and editable text
      When the list fixture renders
      Then the item uses one-line styling
      When the dynamic list item is reconnected
      And the text changes to two lines and the content grows
      Then the item uses two-line styling
