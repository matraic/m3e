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
