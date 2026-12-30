Feature: Textarea
  A textarea provides a multiline form control with optional autosizing.

  Rule: Textareas participate in forms

    Scenario: A visually hidden textarea label remains accessible
      Given a textarea with a hidden label and placeholder
      When the textarea renders
      Then the textarea hidden label is accessible and its placeholder is visible
      When the application shows the textarea label
      Then the textarea label is visible and its placeholder is hidden

    Scenario: A required textarea validates and submits multiline text
      Given a form with a required textarea
      When the textarea renders
      Then the empty textarea is invalid
      When the user enters multiline text
      Then the textarea and form contain the multiline value
      And pressing Enter inserts a newline without submitting the form
      When the textarea form is reset
      Then the textarea and form are empty

    Scenario: A newly connected textarea can be focused immediately
      Given a form with a required textarea
      When the textarea renders
      Then a newly connected textarea focuses its native control immediately

    Scenario: Custom validity can be set before the textarea renders
      Given a form with a required textarea
      When the textarea renders
      Then textarea custom validity works before connection and can be cleared

    Scenario: Textarea validity reflects pending property changes
      Given a form with a required textarea
      When the textarea renders
      Then textarea validity immediately reflects required, value, and readonly changes

    Scenario: Reporting validity before the textarea renders focuses its control
      Given a form with a required textarea
      When the textarea renders
      Then reporting a new required textarea's validity focuses its native control

    Scenario: Disabled and read-only textareas follow form behavior
      Given a form with a disabled textarea and a read-only textarea
      When the textarea renders
      Then the disabled textarea is excluded and the read-only textarea is submitted

    Scenario: A read-only textarea displays a forced error
      Given a read-only textarea with a forced error
      When the textarea renders
      Then the read-only textarea presents and clears its forced error

    Scenario: Programmatic line endings match the native textarea value
      Given a form with a required textarea
      When the textarea renders
      And the application sets a value with mixed line endings
      Then the field and form contain normalized line endings

    Scenario: Reset restores a nonempty initial value
      Given a form with an initially populated textarea
      When the textarea renders
      And the user enters multiline text
      And the textarea form is reset
      Then the initial textarea value is restored

    Scenario: Reset restores the initial textarea value after reconnection
      Given a form with an initially populated textarea
      When the textarea renders
      And the user enters multiline text
      And the textarea reconnects to its form
      When the textarea form is reset
      Then the initial textarea value is restored

    Scenario: Removing the value attribute restores the default value
      Given a form with an initially populated textarea
      When the textarea renders
      And the application removes the textarea value attribute
      Then the textarea and form are empty

    Scenario: Clear and selection actions synchronize the textarea
      Given a clearable textarea with a value
      When the textarea renders
      Then selection and replacement update the textarea and form value
      When the user clears the textarea
      Then the textarea is empty and reports input followed by clear

    Scenario: Selection APIs control the textarea and forward selection events
      Given a clearable textarea with a value
      When the textarea renders
      Then textarea selection methods and properties control the selected range
      And the textarea forwards selection events

    Scenario: Preventing beforeinput stops an edit
      Given a form with a required textarea
      When the textarea renders
      And the application cancels textarea beforeinput
      And the user attempts to edit the textarea
      Then the textarea value remains empty

    Scenario: A noncancelable beforeinput remains noncancelable
      Given a form with a required textarea
      When the textarea renders
      Then a noncancelable textarea beforeinput is forwarded without cancellation

    Scenario: The counter reflects the effective native maximum length
      Given a textarea with a value and hint
      When the textarea renders
      Then the textarea counter follows native maximum length parsing

  Rule: Textareas can grow to fit their content

    Scenario Outline: Adornments and the clear button stay aligned as a textarea grows
      Given an autosizing "<variant>" textarea with adornments
      When the textarea renders
      Then the textarea adornments align with its first line
      When the user enters six lines
      Then the textarea adornments align with its first line
      When the user clears the textarea
      Then the textarea adornments align with its first line

      Examples:
        | variant  |
        | outlined |
        | filled   |

    Scenario: Text adornment spacing works across the textarea shadow boundary
      Given an autosizing "outlined" textarea with adornments
      When the textarea renders
      And the application sets the textarea text adornment spacing
      Then the textarea text adornments have the configured spacing
      And the textarea adornments align with its first line
      When the user enters six lines
      Then the textarea adornments align with its first line

    Scenario Outline: Outlined textarea spacing accommodates first-line actions at each density
      Given an outlined <mode> textarea with actions in <direction> at density <density>
      When the textarea renders
      Then the outlined textarea has <spacing> pixels of vertical text spacing
      And the textarea adornments align with its first line
      And the textarea action focus rings fit within the field
      And the textarea suffix is inset <inset> pixels from the field edge

      Examples:
        | mode   | direction | density | spacing | inset |
        | manual | ltr       | 0       | 16      | 16    |
        | manual | ltr       | -1      | 14      | 18    |
        | manual | rtl       | -2      | 12      | 20    |
        | manual | ltr       | -3      | 10      | 22    |
        | auto   | ltr       | 0       | 16      | 16    |
        | auto   | ltr       | -1      | 14      | 18    |
        | auto   | rtl       | -2      | 12      | 20    |
        | auto   | ltr       | -3      | 10      | 22    |

    Scenario Outline: Shorter text lines retain room for action focus rings
      Given an outlined <mode> textarea with actions in ltr at density <density>
      When the textarea renders
      And the application sets the textarea line height to 16 pixels
      Then the outlined textarea has <spacing> pixels of vertical text spacing
      And the textarea adornments align with its first line
      And the textarea action focus rings fit within the field

      Examples:
        | mode   | density | spacing |
        | manual | 0       | 20      |
        | manual | -3      | 14      |
        | auto   | 0       | 20      |
        | auto   | -3      | 14      |

    Scenario Outline: Outlined spacing remains consistent when autosizing changes
      Given an outlined auto textarea with actions in ltr at density <density>
      When the textarea renders
      Then the outlined textarea has <spacing> pixels of vertical text spacing
      When the application disables textarea autosizing
      Then the outlined textarea has <spacing> pixels of vertical text spacing
      When the application enables textarea autosizing
      Then the outlined textarea has <spacing> pixels of vertical text spacing

      Examples:
        | density | spacing |
        | 0       | 16      |
        | -3      | 10      |

    Scenario Outline: Expressive outlined textarea actions align with the first line
      Given an outlined <mode> textarea with actions in <direction> at density <density>
      When the textarea renders
      And the application sets the textarea appearance to expressive
      Then the textarea adornments align with its first line
      And the textarea action focus rings fit within the field
      When the application sets the textarea line height to 16 pixels
      Then the textarea adornments align with its first line
      And the textarea action focus rings fit within the field

      Examples:
        | mode   | direction | density |
        | manual | ltr       | 0       |
        | auto   | rtl       | -3      |

    Scenario: Autosize is opt-in
      Given a textarea with three rows
      When the textarea renders
      Then it uses native rows and manual vertical resizing

    Scenario Outline: Manual resize handles reach the field edge without losing text padding
      Given a manually resizable "<variant>" textarea in <direction>
      When the textarea renders
      Then the textarea resize handle reaches the field edge with text padding
      When the textarea is manually resized
      Then the textarea resize handle reaches the field edge with text padding

      Examples:
        | variant  | direction |
        | outlined | ltr       |
        | filled   | ltr       |
        | outlined | rtl       |
        | filled   | rtl       |

    Scenario: The resize handle stays at the edge alongside trailing content
      Given a manually resizable textarea with trailing content
      When the textarea renders
      Then the textarea resize handle reaches the field edge with text padding
      When the textarea is manually resized
      Then the textarea resize handle reaches the field edge with text padding
      When the user clears the textarea
      Then the textarea resize handle reaches the field edge with text padding
      When the document direction changes to right-to-left
      Then the textarea resize handle reaches the field edge with text padding

    Scenario: The expressive textarea resize handle stays at the edge alongside trailing content
      Given a manually resizable textarea with trailing content
      When the textarea renders
      And the application sets the textarea appearance to expressive
      Then the textarea resize handle reaches the field edge with text padding
      When the textarea is manually resized
      Then the textarea resize handle reaches the field edge with text padding

    Scenario Outline: An expressive textarea without a visible label keeps its resize handle at the bottom
      Given an expressive "<variant>" textarea with <label> in <direction> at density <density>
      When the textarea renders
      Then the textarea resize handle reaches the bottom with <padding> pixels of text padding
      When the textarea is manually resized
      Then the textarea resize handle reaches the bottom with <padding> pixels of text padding

      Examples:
        | variant  | label        | direction | density | padding |
        | outlined | hidden label | ltr       | 0       | 24      |
        | filled   | hidden label | rtl       | -3      | 18      |
        | outlined | no label     | rtl       | -3      | 18      |
        | filled   | no label     | ltr       | 0       | 24      |

    Scenario: Hiding a textarea label preserves action alignment and resizing when toggled
      Given an outlined manual textarea with actions in ltr at density 0
      When the textarea renders
      And the application sets the textarea appearance to expressive
      And the application hides the textarea label
      Then the textarea resize handle reaches the bottom with 24 pixels of text padding
      And the textarea adornments align with its first line
      And the textarea action focus rings fit within the field
      When the application shows the textarea label
      Then the textarea resize handle reaches the field edge with text padding
      When the application hides the textarea label
      And the application enables textarea autosizing
      Then the textarea adornments align with its first line
      When the application disables textarea autosizing
      Then the textarea resize handle reaches the bottom with 24 pixels of text padding

    Scenario Outline: The resize handle remains usable alongside a clear button in a short field
      Given a one-row manually resizable "<variant>" textarea with a clear button in <direction> at density <density>
      When the textarea renders
      Then the textarea suffix is inset <inset> pixels from the field edge
      And the clear button leaves at least 12 pixels for the resize corner
      And the textarea resize corner is unobstructed
      When the user clears the textarea
      Then the textarea value remains empty
      When the user enters one line
      Then the textarea resize corner is unobstructed
      When the textarea is manually resized
      And the user clears the textarea
      Then the textarea value remains empty

      Examples:
        | variant  | direction | density | inset |
        | outlined | ltr       | 0       | 16    |
        | outlined | rtl       | -1      | 18    |
        | outlined | ltr       | -2      | 20    |
        | outlined | rtl       | -3      | 22    |
        | filled   | rtl       | 0       | 16    |
        | filled   | ltr       | -3      | 22    |

    Scenario: Autosizing responds to input and row limits
      Given an autosizing textarea with row limits
      When the textarea renders
      Then the textarea starts at its minimum height
      When the user enters six lines
      Then the textarea grows to its maximum height
      When the application changes the maximum rows
      Then the textarea follows the new maximum height
      When the user enters one line
      Then the textarea starts at its minimum height

    Scenario: Autosizing can shrink below the native row count
      Given an autosizing textarea with one minimum row and three native rows
      When the textarea renders
      Then the textarea height is one line

    Scenario: Programmatic changes and reset update autosizing
      Given an autosizing textarea in a form
      When the textarea renders
      And the application sets a multiline value
      Then the textarea grows to fit the programmatic value
      When the textarea form is reset
      Then the textarea returns to its initial height

    Scenario: Autofill synchronizes the value and height
      Given an autosizing textarea in a form
      When the textarea renders
      And the browser autofills the textarea without an input event
      Then the textarea form value and height reflect autofill

    Scenario: Autosizing can be toggled
      Given an autosizing textarea in a form
      When the textarea renders
      And the application sets a multiline value
      And the application disables textarea autosizing
      Then native rows and manual vertical resizing are restored
      When the application enables textarea autosizing
      Then the textarea grows to fit the programmatic value

    Scenario: Autosizing responds to a changed multiline placeholder
      Given an autosizing textarea in a form
      When the textarea renders
      And the application sets a multiline placeholder
      Then the textarea grows to fit the placeholder

    Scenario: Changing the placeholder preserves the selection
      Given an autosizing textarea in a form
      When the textarea renders
      And the application sets a multiline value
      And the user selects part of the textarea
      And the application sets a multiline placeholder
      Then the textarea retains its selection

    Scenario: Autosizing preserves the caret while editing
      Given an autosizing textarea in a form
      When the textarea renders
      And the application sets a multiline value
      And the user edits in the middle of the textarea
      Then the textarea retains the caret after the edit

