Feature: Secret
  Secrets present mask or revealed content without retrieving or protecting it.

  Scenario: Secret content and field controls use their registered translations
    Given a French secret and secret field
    When the localized secrets render
    Then the concealed secret label "Content hidden" uses language "en"
    And the secret field toggle "Show secret" uses language "en"
    When French secret translations are registered
    Then the concealed secret label "Contenu masqué" uses language "fr"
    And the secret field toggle "Afficher le secret" uses language "fr"
    When the user reveals the secret field
    Then the secret field toggle "Masquer le secret" uses language "fr"
    When the secret field hide label is overridden
    Then the secret field toggle "Hide" has no explicit language
    When the secret field hide label is removed
    Then the secret field toggle "Masquer le secret" uses language "fr"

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

  Scenario Outline: Reveal and conceal events describe completed changes
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application changes secret state twice using <action>
    Then the secret reports reveal and conceal events without content

    Examples:
      | action    |
      | method    |
      | property  |
      | attribute |

  Scenario Outline: Initial presentation does not dispatch lifecycle events
    Given a secret initially <state>
    When the secret renders
    Then the secret has not dispatched reveal lifecycle events

    Examples:
      | state  |
      | revealed  |
      | concealed |

  Scenario: Restoring state before rendering does not dispatch lifecycle events
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application restores secret state before rendering
    Then the secret has not dispatched reveal lifecycle events
    And only the mask content is exposed

  Scenario Outline: Revealing can be canceled before rendering
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application tries to cancel secret revealing
    And the application requests secret reveal using <action>
    Then the secret reports a canceled reveal request
    And the secret remains concealed
    And only the mask content is exposed
    And its initial presentation is not animated
    And the secret has not dispatched reveal lifecycle events

    Examples:
      | action    |
      | method    |
      | property  |
      | attribute |

  Scenario: Concealing dispatches an event after the change
    Given a secret with safe mask content
    When the secret renders
    And the application observes secret events
    And the application shows the secret
    And the application hides the secret
    Then the secret remains concealed
    And only the mask content is exposed
    And the secret reports reveal and conceal events without content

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
