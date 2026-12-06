Feature: Mutation controller slot observation
  The mutation controller monitors assigned content and slot assignment changes.

  Scenario: Directly assigned text node changes are reported
    Given a mutation controller with slotted content
    When the controller observes the default slot and its text changes
    Then the direct text mutation is reported

  Scenario: Multiple slots and an element remain observed after a slot changes
    Given a mutation controller with slotted content
    When the controller observes both named slots and an element
    And the named contents and element change
    Then mutations from all three targets are reported
    When the first slot's assigned element is replaced
    Then the slot assignment change is reported
    When the replacement, the second slot, and the removed element change
    Then only the replacement and second slot mutations are reported
    When the first slot is unobserved and the remaining targets change
    Then mutations from the remaining targets are reported

  Scenario: Pending mutations survive observation changes
    Given a mutation controller with slotted content
    When a mutation is pending while another slot is observed
    Then the pending mutation is reported
