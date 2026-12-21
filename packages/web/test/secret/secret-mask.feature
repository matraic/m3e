Feature: Secret value formatting
  Secret mask formatting creates display-only replacements for supplied values.

  Scenario Outline: Built-in secret patterns format a value
    Then formatting "<value>" with secret mask "<pattern>" produces "<result>"

    Examples:
      | value     | pattern         | result    |
      | 123456789 | full            | ••••••••• |
      | 123456789 | show-first      | 12••••••• |
      | 123456789 | show-last       | •••••6789 |
      | 123456789 | show-first-last | 12•••6789 |
      | 1234      | show-last       | ••••      |
      | 123456    | show-first-last | ••••••    |
      | A😀B      | show-last       | •••       |

  Scenario: Formatting can be preserved without counting separators
    Then preserving formatting in a secret mask produces "•••-••-6789"
    And a value consisting only of formatting characters is concealed

  Scenario: Visible counts can be configured independently
    Then a secret mask can reveal one leading and two trailing characters

  Scenario: Full masks can use a fixed length
    Then fixed-length secret masks hide the original length

  Scenario: Invalid formatter options are rejected
    Then invalid secret formatter options report errors
