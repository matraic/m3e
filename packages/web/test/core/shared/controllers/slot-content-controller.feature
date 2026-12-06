Feature: Slot content controller
  The slot content controller synchronizes assigned content across the host lifecycle.

  Scenario: Assigned content and nested text changes are synchronized
    Given a host with a slot content controller
    Then the initial slot content is synchronized
    When the directly assigned text changes
    Then the updated direct text is synchronized
    When the text inside an assigned element changes
    Then the updated nested text is synchronized
    When the assigned content is replaced
    Then the replacement content is synchronized

  Scenario: Content is synchronized after the host reconnects
    Given a host with a slot content controller
    When the host is disconnected and its content changes
    Then no disconnected content changes are reported
    When the host reconnects
    Then the disconnected content change is synchronized
    When the reconnected content changes
    Then the reconnected content change is synchronized

  Scenario: Changing the resolved slot updates observation
    Given a host with a slot content controller
    When the slot is no longer available
    Then the missing slot is synchronized
    When a replacement slot becomes available
    Then the replacement slot content is synchronized
    When the replacement slot content changes
    Then the replacement slot change is synchronized

  Scenario: A controller added after rendering synchronizes the slot
    Given a host rendered before its slot content controller is added
    When the slot content controller is added
    Then the initial slot content is synchronized
    When the directly assigned text changes
    Then the updated direct text is synchronized

  Scenario: The default configuration observes direct children of assigned elements
    Given a host with a default slot content controller
    When a direct child is added to the assigned element
    Then the added child content is synchronized
