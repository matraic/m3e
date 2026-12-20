Feature: Secret
  Secrets present mask or revealed content without retrieving or protecting it.

  Scenario: Mask content is replaced by revealed content
    Given a secret with safe mask content
    When the secret renders
    Then only the mask content is exposed
    When the application shows the secret
    Then only the revealed content is exposed
    When the application hides the secret
    Then only the mask content is exposed

  Scenario: Initially revealed content does not fade
    Given an initially revealed secret
    When the secret renders
    Then its initial presentation is not animated
    And only the revealed content is exposed

  Scenario Outline: Revealing inline content preserves its line height
    Given an inline secret using "<variant>" with "<alignment>" alignment
    When the secret renders
    And the application measures the concealed secret line
    And the application shows the secret
    Then the secret line has not changed height
    When the application hides the secret
    Then the secret line has not changed height

    Examples:
      | variant  | alignment |
      | blackout | baseline  |
      | blackout | middle    |
      | noise    | baseline  |
      | noise    | middle    |

  Scenario Outline: Secret text aligns with surrounding text
    Given an inline secret using "<variant>" with "default" alignment
    When the secret renders
    Then the secret text aligns with the surrounding text
    When the application shows the secret
    Then the secret text aligns with the surrounding text

    Examples:
      | variant  |
      | blackout |
      | noise    |

  Scenario Outline: Presentation changes fade in
    Given a secret with <presentation> content to animate
    When the secret renders
    Then its initial presentation is not animated
    When the application observes the secret being revealed
    Then the incoming presentation fades in
    And the revealed content is immediately available
    When the application observes the secret being concealed
    Then the incoming presentation fades in
    And the revealed content is immediately concealed

    Examples:
      | presentation |
      | mask  |
      | blackout     |
      | blur         |
      | noise        |

  Scenario Outline: Concealment follows the host's rounded corners without duplicating its border
    Given a rounded secret in "<variant>" variant
    When the secret renders
    Then the secret concealment inherits its radius without nested borders
    When the application measures the concealed secret line
    And the application shows the secret
    Then the secret line has not changed height
    And the secret text aligns with the surrounding text
    When the application hides the secret
    Then the secret line has not changed height
    And the secret concealment inherits its radius without nested borders

    Examples:
      | variant  |
      | blackout |
      | blur     |
      | noise    |

  Scenario Outline: Concealing during a reveal replaces the outgoing presentation immediately
    Given a secret with <presentation> content to animate
    When the secret renders
    And the application conceals the secret during its reveal
    Then the incoming presentation fades in
    And the revealed content is immediately concealed

    Examples:
      | presentation |
      | mask  |
      | blackout     |
      | blur         |
      | noise        |

  Scenario Outline: Reduced motion shows presentations immediately
    Given a secret with <presentation> content to animate
    And reduced motion is preferred for the secret
    When the secret renders
    When the application observes the secret being revealed
    Then the incoming presentation is not animated
    And the revealed content is immediately available
    When the application observes the secret being concealed
    Then the incoming presentation is not animated
    And the revealed content is immediately concealed

    Examples:
      | presentation |
      | mask  |
      | blackout     |
      | blur         |
      | noise        |

  Scenario: An unchanged visible fallback does not fade
    Given a secret with visible content to animate
    When the secret renders
    When the application observes the secret being revealed
    Then the incoming presentation is not animated
    And the revealed content is immediately available
    When the application observes the secret being concealed
    Then the incoming presentation is not animated
    And the revealed content is immediately available

  Scenario Outline: Default content is used when mask content is absent
    Given a secret without mask content in "<variant>" variant
    When the secret renders
    Then its active presentation is "<variant>"
    And fallback interaction is "<interaction>"
    When the application shows the secret
    Then the fallback content is visible and interactive

    Examples:
      | variant  | interaction |
      | blackout | concealed   |
      | blur     | concealed   |
      | noise    | concealed   |
      | none     | available   |

  Scenario Outline: Effects apply to supplied mask content
    Given a secret with safe mask content in "<variant>" variant
    When the secret renders
    Then only the mask content is exposed
    And its active presentation is "<variant>"
    When the application shows the secret
    Then only the revealed content is exposed

    Examples:
      | variant  |
      | blackout |
      | blur     |
      | noise    |
      | none     |

  Scenario: Mask content can be added and removed dynamically
    Given a secret without mask content in "none" variant
    When the secret renders
    Then the fallback content is visible and interactive
    When the application adds safe mask content
    Then only the mask content is exposed
    When the application removes the mask content
    Then the fallback content is visible and interactive

  Scenario: Noise uses a static opaque overlay
    Given a secret without mask content in "noise" variant
    When the secret renders
    Then the secret has a static opaque noise overlay
    When forced colors are enabled for the secret
    Then the noise overlay uses a solid system color

  Scenario Outline: Noise colors follow the theme
    Given a noise secret in the "<scheme>" theme
    When the secret renders
    Then the noise uses background "var(--md-sys-color-surface-container-highest)" and texture "var(--md-sys-color-on-surface)"
    When the application changes the secret theme to "<other-scheme>"
    Then the noise uses background "var(--md-sys-color-surface-container-highest)" and texture "var(--md-sys-color-on-surface)"

    Examples:
      | scheme | other-scheme |
      | light  | dark         |
      | dark   | light        |

  Scenario: Noise colors can be customized
    Given a noise secret with custom colors
    When the secret renders
    Then the noise uses background "#002040" and texture "#80c0ff"

  Scenario: Noise renders when CSP forbids image sources
    Given a noise secret with image sources forbidden by CSP
    When the secret renders
    Then the secret has a static opaque noise overlay
    And the secret has not violated CSP

  Scenario: Noise filters remain independent when another secret is revealed
    Given two independent noise secrets
    When the secret renders
    Then the noise secrets have independent filters
    When the application reveals secret "first" using method
    Then only the second secret has a noise texture

  Scenario: Concealed fallback text can be localized
    Given a secret without mask content in "blur" variant
    When the secret renders
    And the application changes the concealed label
    Then assistive technology receives the localized label instead of the content

  Scenario Outline: Toggle events describe actual changes
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application changes secret state twice using <action>
    Then the secret reports opening and closing toggle events without content

    Examples:
      | action    |
      | method    |
      | property  |
      | attribute |

  Scenario Outline: Initial presentation does not dispatch toggle events
    Given a secret initially <state>
    When the secret renders
    Then the secret has not dispatched toggle events

    Examples:
      | state  |
      | open   |
      | closed |

  Scenario: Restoring state before rendering does not dispatch toggle events
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application restores secret state before rendering
    Then the secret has not dispatched toggle events
    And only the mask content is exposed

  Scenario Outline: Opening can be canceled before rendering
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application tries to cancel secret opening
    And the application requests secret opening using <action>
    Then the secret reports a canceled opening request
    And the secret remains closed
    And only the mask content is exposed
    And its initial presentation is not animated
    And the secret has not dispatched toggle events

    Examples:
      | action    |
      | method    |
      | property  |
      | attribute |

  Scenario: Closing cannot be canceled
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application shows the secret
    And the application tries to cancel secret closing
    And the application hides the secret
    Then the secret reports a noncancelable closing request
    And the secret remains closed
    And only the mask content is exposed
    And the secret reports opening and closing toggle events without content

  Scenario Outline: Invalid presentation variants use the blackout default
    Given a secret without mask content in "<variant>" variant
    When the secret renders
    Then its active presentation is "blackout"

    Examples:
      | variant |
      | invalid |
      | visible |

  Scenario Outline: A form field does not focus a concealed control
    Given a secret in a form field using <presentation>
    When the secret renders
    And the application observes focus attempts on the sensitive field input
    And the user clicks the secret's form field
    Then the sensitive field input has not been asked to focus
    When the application shows the secret
    And the user clicks the secret's form field
    Then the sensitive field input is focused
    And the sensitive field input has been asked to focus once
    When the user leaves the sensitive field input
    And the application hides the secret
    And the user clicks the secret's form field
    Then the sensitive field input has been asked to focus once

    Examples:
      | presentation |
      | mask  |
      | blackout     |
      | blur         |

  Scenario Outline: A form field does not activate a concealed custom control
    Given a sensitive select in a form field using <presentation> and <display> display
    When the secret renders
    And the application observes the sensitive select container click handler
    And the user clicks the secret's form field
    Then the sensitive select container click handler has not been called
    When the application shows the secret
    And the user clicks the secret's form field
    Then the sensitive select container click handler has been called once

    Examples:
      | presentation | display     |
      | mask  | inline-flex |
      | blackout     | contents    |

  Scenario Outline: Named secrets reveal exclusively
    Given secrets sharing a name in a <root>
    When the secret renders
    And the application observes grouped secret events
    And the application reveals secret "first" using <action>
    Then the revealed secrets are "first"
    When the application reveals secret "second" using <action>
    Then the revealed secrets are "second"
    And the first secret has dispatched one closing toggle event

    Examples:
      | root     | action    |
      | document | method    |
      | document | property  |
      | document | attribute |
      | shadow   | method    |

  Scenario: Unnamed secrets and separate groups remain independent
    Given independent secrets
    When the secret renders
    And the application reveals secret "first" using method
    And the application reveals secret "second" using method
    And the application reveals secret "third" using method
    And the application reveals secret "fourth" using method
    Then the revealed secrets are "first,second,third,fourth"

  Scenario: A canceled opening leaves the group's revealed secret unchanged
    Given secrets sharing a name in a document
    When the secret renders
    And the application reveals secret "first" using method
    And the application tries to cancel opening of secret "second"
    And the application reveals secret "second" using method
    Then the revealed secrets are "first"

  Scenario: A group conceals peers even if they try to cancel closing
    Given secrets sharing a name in a document
    When the secret renders
    And the application reveals secret "first" using method
    And the application tries to cancel closing of secret "first"
    And the application reveals secret "second" using method
    Then the revealed secrets are "second"

  Scenario: Group names are matched literally
    Given secrets sharing a name in a document
    When the secret renders
    And the application assigns a special group name
    And the application reveals secret "first" using method
    And the application reveals secret "second" using method
    Then the revealed secrets are "second"

  Scenario: Changing a revealed secret's name reconciles its group
    Given independent secrets
    When the secret renders
    And the application reveals secret "first" using method
    And the application reveals secret "second" using method
    And the application moves the second secret into the first group
    Then the revealed secrets are "second"

  Scenario: Initially revealed secrets reconcile their group
    Given initially revealed grouped secrets
    When the secret renders
    Then only one grouped secret is revealed

  Scenario: Moving a revealed secret into another root reconciles its group
    Given secrets in separate roots with the same name
    When the secret renders
    And the application reveals secret "first" using method
    And the application reveals secret "second" using method
    Then the revealed secrets are "first,second"
    When the application moves the second secret into the first root
    Then the revealed secrets are "second"
