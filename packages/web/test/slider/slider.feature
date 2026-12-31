Feature: Slider
  Sliders let users select a value or a range with accessible thumbs.

  Rule: Thumbs expose accessible value semantics

    Scenario: A thumb exposes its name, value, bounds, and orientation

      Given a single slider
      When the slider renders
      Then slider thumb "Volume" exposes minimum 0, maximum 100, and value 50
      And slider thumb "Volume" exposes orientation "horizontal"

    Scenario: Custom bounds are exposed

      Given a single slider with attributes 'min="10" max="20"' and value 15
      When the slider renders
      Then slider thumb "Volume" exposes minimum 10, maximum 20, and value 15

    Scenario: Range thumbs are bounded by their neighbors

      Given a range slider
      When the slider renders
      Then slider thumb "Minimum" exposes minimum 0, maximum 75, and value 25
      And slider thumb "Maximum" exposes minimum 25, maximum 100, and value 75

    Scenario: Vertical sliders expose their orientation

      Given a single slider with attributes 'orientation="vertical"' and value 40
      When the slider renders
      Then slider thumb "Volume" exposes orientation "vertical"

    Scenario: A thumb supports an external accessible label and value text

      Given a slider labelled by external text with an accessible value description
      When the slider renders
      Then slider thumb "Playback volume" exposes minimum 0, maximum 100, and value 50
      And slider thumb "Playback volume" exposes value text "Half volume"

    Scenario: Range thumbs are separate tab stops in DOM order

      Given a range slider
      When the slider renders
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Minimum" is focused
      When the user presses slider key "Tab"
      Then slider thumb "Maximum" is focused
      When the user presses slider key "Tab"
      Then focus moves past the slider

    Scenario: Disabled thumbs are skipped by keyboard navigation

      Given a single slider with attributes 'disabled' and value 50
      When the slider renders
      Then slider thumb "Volume" is exposed as disabled
      When the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then focus moves past the slider

    Scenario: Keyboard focus shows a ring but pointer focus does not

      Given a single slider
      When the slider renders
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Volume" has a visible focus ring
      When the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" is focused
      And slider thumb "Volume" has no visible focus ring

    Scenario: Forced colors preserve the keyboard focus indicator

      Given forced colors are active for sliders
      And a single slider
      When the slider renders
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Volume" has a visible focus ring

    Scenario: Re-enabling a slider restores keyboard access

      Given a single slider with attributes 'disabled' and value 50
      When the slider renders
      And the application enables the slider
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Volume" is focused
      When the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 51

  Rule: Keyboard interaction respects steps and bounds

    Scenario Outline: An unset thumb starts keyboard interaction from its accessible minimum

      Given a single slider without a thumb value and minimum <minimum>
      When the slider renders
      Then slider thumb "Volume" exposes minimum <minimum>, maximum 100, and value <minimum>
      When the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value <value>

      Examples:
        | minimum | value |
        | 0       | 1     |
        | 10      | 11    |

    Scenario: An unset upper thumb starts keyboard interaction from its neighbor

      Given a range slider without an upper thumb value
      When the slider renders
      Then slider thumb "Maximum" exposes minimum 25, maximum 100, and value 25
      When the user focuses slider thumb "Maximum"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Maximum" has value 26
      And slider thumb "Minimum" has value 25

    Scenario: Arrow keys change the value by one step

      Given a single slider
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 51
      When the user presses slider key "ArrowUp"
      Then slider thumb "Volume" has value 52
      When the user presses slider key "ArrowLeft"
      And the user presses slider key "ArrowDown"
      Then slider thumb "Volume" has value 50

    Scenario: A custom step controls keyboard increments

      Given a single slider with attributes 'step="5"' and value 50
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 55

    Scenario: Home, End, and page keys jump through values

      Given a single slider
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "Home"
      Then slider thumb "Volume" has value 0
      When the user presses slider key "PageUp"
      Then slider thumb "Volume" has value 10
      When the user presses slider key "PageDown"
      Then slider thumb "Volume" has value 0
      When the user presses slider key "End"
      Then slider thumb "Volume" has value 100

    Scenario Outline: Arrow keys cannot exceed either bound

      Given a single slider with attributes '' and value <value>
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "<key>"
      Then slider thumb "Volume" has value <value>

      Examples:
        | value | key        |
        | 100   | ArrowRight |
        | 0     | ArrowLeft  |

    Scenario Outline: Page keys honor custom steps and direction

      Given a slider with step <step> and direction "<direction>"
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "<key>"
      Then slider thumb "Volume" has value <value>

      Examples:
        | step | direction | key      | value |
        | 5    | ltr       | PageUp   | 55    |
        | 5    | ltr       | PageDown | 45    |
        | 5    | rtl       | PageUp   | 45    |
        | 5    | rtl       | PageDown | 55    |
        | 1    | rtl       | PageUp   | 40    |
        | 1    | rtl       | PageDown | 60    |

    Scenario: Space does not change the value or scroll the page

      Given a single slider on a scrollable page
      When the slider renders
      And the application observes slider events
      And the user focuses slider thumb "Volume"
      And the application observes Space scrolling
      And the user presses slider key "Space"
      Then slider thumb "Volume" has value 50
      And the slider events are ""
      And Space scrolling was prevented

    Scenario Outline: Range thumbs cannot cross their neighbor

      Given a range slider
      When the slider renders
      And the user focuses slider thumb "<thumb>"
      And the user presses slider key "<key>"
      Then slider thumb "<thumb>" has value <value>

      Examples:
        | thumb   | key  | value |
        | Minimum | End  | 75    |
        | Maximum | Home | 25    |

    Scenario Outline: Keyboard direction follows the slider axis

      Given a single slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "<key>"
      Then slider thumb "Volume" has value <value>

      Examples:
        | orientation | direction | key        | value |
        | horizontal  | rtl       | ArrowRight | 49    |
        | horizontal  | rtl       | ArrowLeft  | 51    |
        | vertical    | ltr       | ArrowUp    | 51    |
        | vertical    | rtl       | ArrowUp    | 51    |
        | vertical    | rtl       | ArrowDown  | 49    |

  Rule: Input events can be observed and canceled

    Scenario: Keyboard input commits on key release

      Given a single slider
      When the slider renders
      And the application observes slider events
      And the user focuses slider thumb "Volume"
      And the user holds slider key "ArrowRight"
      Then the slider events are "beforeinput,input"
      When the user releases slider key "ArrowRight"
      Then the slider events are "beforeinput,input,change"

    Scenario: Canceling beforeinput prevents a keyboard change

      Given a single slider
      When the slider renders
      And the application cancels slider beforeinput
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 50
      And the slider events are "beforeinput"

    Scenario: An unchanged value dispatches no input events

      Given a single slider with attributes '' and value 0
      When the slider renders
      And the application observes slider events
      And the user focuses slider thumb "Volume"
      And the user presses slider key "Home"
      Then the slider events are ""

    Scenario: Canceling beforeinput prevents a track click change

      Given a single slider
      When the slider renders
      And the application cancels slider beforeinput
      And the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" has value 50
      And the slider events are "beforeinput"

  Rule: Pointer interaction selects and drags values

    Scenario: A vertical touch gesture preserves the value when canceled

      Given a single slider
      When the slider renders
      And the user starts a touch gesture on slider thumb "Volume" and moves vertically
      And the touch gesture is canceled
      Then slider thumb "Volume" has value 50

    Scenario: A touch tap selects a value

      Given a single slider
      When the slider renders
      And the user taps slider value 20 beside thumb "Volume"
      Then slider thumb "Volume" has value 20

    Scenario: A horizontal touch drag moves the thumb

      Given a single slider
      When the slider renders
      And the user touch drags slider thumb "Volume" to value 80
      Then slider thumb "Volume" has value 80

    Scenario: A track click initializes an unset thumb

      Given a single slider without a thumb value and minimum 0
      When the slider renders
      And the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" is focused

    Scenario: Clicking the track selects a value and focuses the thumb

      Given a single slider
      When the slider renders
      And the user clicks slider value 20 beside thumb "Volume"
      Then slider thumb "Volume" has value 20
      And slider thumb "Volume" is focused

    Scenario Outline: Track clicks outside the range move the appropriate thumb

      Given a range slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      Then slider thumb "Maximum" has transform "<transform>"
      When the application observes slider events
      And the user clicks slider value 90 beside thumb "Minimum"
      Then slider thumb "Maximum" has value 90
      And slider thumb "Minimum" has value 25
      When the user clicks slider value 10 beside thumb "Minimum"
      Then slider thumb "Maximum" has value 90
      And slider thumb "Minimum" has value 10
      And the slider events are "beforeinput,input,change,beforeinput,input,change"

      Examples:
        | orientation | direction | transform                     |
        | horizontal  | ltr       | matrix(1, 0, 0, 1, 213, 0)     |
        | horizontal  | rtl       | matrix(1, 0, 0, 1, -213, 0)    |
        | vertical    | ltr       | matrix(1, 0, 0, 1, 0, -138)    |

    Scenario Outline: Track clicks inside the range move the nearest thumb

      Given a range slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the application observes slider events
      And the user clicks slider value <value> beside thumb "Minimum"
      Then slider thumb "Minimum" has value <minimum>
      And slider thumb "Maximum" has value <maximum>
      And slider thumb "<focused>" is focused
      And the slider events are "beforeinput,input,change"

      Examples:
        | orientation | direction | value | minimum | maximum | focused |
        | horizontal  | ltr       | 40    | 40      | 75      | Minimum |
        | horizontal  | ltr       | 60    | 25      | 60      | Maximum |
        | horizontal  | ltr       | 50    | 25      | 50      | Maximum |
        | horizontal  | rtl       | 40    | 40      | 75      | Minimum |
        | horizontal  | rtl       | 60    | 25      | 60      | Maximum |
        | horizontal  | rtl       | 50    | 25      | 50      | Maximum |
        | vertical    | ltr       | 40    | 40      | 75      | Minimum |
        | vertical    | ltr       | 60    | 25      | 60      | Maximum |
        | vertical    | ltr       | 50    | 25      | 50      | Maximum |

    Scenario: Clicking beyond a disabled upper thumb does not move the lower thumb

      Given a range slider with a disabled upper thumb
      When the slider renders
      And the application observes slider events
      And the user clicks slider value 95 beside thumb "Minimum"
      Then slider thumb "Minimum" has value 25
      And slider thumb "Maximum" has value 75
      And the slider events are ""

    Scenario: Clicking inside the range does not move a disabled nearest thumb

      Given a range slider with a disabled upper thumb
      When the slider renders
      And the application observes slider events
      And the user clicks slider value 60 beside thumb "Minimum"
      Then slider thumb "Minimum" has value 25
      And slider thumb "Maximum" has value 75
      And the slider events are ""

    Scenario: Dragging moves a thumb

      Given a single slider
      When the slider renders
      And the user drags slider thumb "Volume" to value 80
      Then slider thumb "Volume" has value 80

    Scenario Outline: Dragging a range thumb leaves its neighbor unchanged and cannot cross it

      Given a range slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the user drags slider thumb "<thumb>" to value <value>
      Then slider thumb "Minimum" has value <minimum>
      And slider thumb "Maximum" has value <maximum>
      And slider thumb "<thumb>" is focused
      And slider thumb "Minimum" exposes minimum 0, maximum <maximum>, and value <minimum>
      And slider thumb "Maximum" exposes minimum <minimum>, maximum 100, and value <maximum>

      Examples:
        | orientation | direction | thumb   | value | minimum | maximum |
        | horizontal  | ltr       | Minimum | 40    | 40      | 75      |
        | horizontal  | ltr       | Maximum | 60    | 25      | 60      |
        | horizontal  | ltr       | Minimum | 90    | 75      | 75      |
        | horizontal  | ltr       | Maximum | 10    | 25      | 25      |
        | horizontal  | rtl       | Minimum | 90    | 75      | 75      |
        | horizontal  | rtl       | Maximum | 10    | 25      | 25      |
        | vertical    | ltr       | Minimum | 90    | 75      | 75      |
        | vertical    | ltr       | Maximum | 10    | 25      | 25      |

    Scenario: Dragging a disabled range thumb changes neither value

      Given a range slider with a disabled upper thumb
      When the slider renders
      And the application observes slider events
      And the user drags slider thumb "Maximum" to value 90
      Then slider thumb "Minimum" has value 25
      And slider thumb "Maximum" has value 75
      And the slider events are ""

    Scenario: Track clicks snap to a discrete step

      Given a single slider with attributes 'step="25" discrete' and value 50
      When the slider renders
      And the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" has value 75

    Scenario: A disabled slider ignores track clicks

      Given a single slider with attributes 'disabled' and value 50
      When the slider renders
      And the application observes slider events
      And the user clicks slider value 90 beside thumb "Volume"
      Then slider thumb "Volume" has value 50
      And slider thumb "Volume" is exposed as disabled
      And the slider events are ""

    Scenario: A slider spanning zero exposes the zero tick and snaps pointer values

      Given a single slider with attributes 'min="-50" max="50" step="5"' and value -25
      When the slider renders
      Then the slider zero tick is visible and inactive
      When the user clicks slider value 32 beside thumb "Volume"
      Then slider thumb "Volume" has value 30
      And the slider zero tick is visible and active
      When the user clicks slider value 0 beside thumb "Volume"
      Then slider thumb "Volume" has value 0
      And the slider zero tick is hidden by the thumb

    Scenario: A stepped drag animates and clears its transition on completion

      Given an animated stepped slider
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application observes slider events
      And the application observes slider transform transitions
      And the user starts dragging slider thumb "Volume"
      And the pointer delivers a slow movement to slider value 80
      And the user releases the slider pointer
      Then slider thumb "Volume" has value 80
      And the slider transform animation completes

    Scenario: A fast drag stops animating and follows the pointer immediately

      Given an animated stepped slider
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the user starts dragging slider thumb "Volume"
      And the pointer delivers a slow movement to slider value 75
      Then slider thumb "Volume" has an active transform transition
      When the pointer delivers a fast movement to slider value 90
      Then slider thumb "Volume" has value 90
      And slider thumb "Volume" has no transform transition
      When the user releases the slider pointer
      Then slider thumb "Volume" is focused

    Scenario Outline: Dragging between stop indicators snaps without a spring

      Given an animated slider with stop indicators
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application customizes slider spring motion
      And the user starts dragging slider thumb "Volume"
      And the pointer delivers a <speed> movement to slider value 77
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" immediately stops its transform transition
      And the slider track immediately stops its position transition
      And slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 227.2, 0)"
      When the pointer delivers a <speed> movement to slider value 86
      Then slider thumb "Volume" has value 90
      And slider thumb "Volume" immediately stops its transform transition
      And the slider track immediately stops its position transition
      And slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 255.6, 0)"
      When the user releases the slider pointer
      Then slider thumb "Volume" is focused

      Examples:
        | speed |
        | slow  |
        | fast  |

    Scenario: A track click springs to the nearest stop indicator

      Given an animated slider with stop indicators
      When the slider renders
      And the application customizes slider spring motion
      And the user clicks slider value 77 beside thumb "Volume"
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" and its track use the spatial spring

    Scenario Outline: A springing thumb keeps the track clear of the endpoint

      Given an animated slider with stop indicators
      When the slider renders
      And the application sets slider thumb "Volume" to value <start>
      Then slider thumb "Volume" has transform "<transform>"
      When the application sets an overshooting slider spring
      And the user clicks slider value <click> beside thumb "Volume"
      Then slider thumb "Volume" has value <value>
      When slider thumb "Volume" reaches its spring overshoot
      Then the slider track stays clear of the thumb at endpoint <value>
      When slider thumb "Volume" reaches its inward rebound
      Then no terminal track reappears beyond slider thumb "Volume" at endpoint <value>
      When the user presses slider key "<key>"
      Then slider thumb "Volume" has value <next>
      And slider thumb "Volume" has a 2 pixel handle and 6 pixel track gaps

      Examples:
        | start | transform                 | click | value | key        | next |
        | 100   | matrix(1, 0, 0, 1, 284, 0) | 4     | 0     | ArrowRight | 10   |
        | 0     | matrix(1, 0, 0, 1, 0, 0)   | 98    | 100   | ArrowLeft  | 90   |

    Scenario Outline: A range thumb keeps the track clear during endpoint overshoot

      Given an animated range slider with stop indicators
      When the slider renders
      Then slider thumb "Minimum" has transform "matrix(1, 0, 0, 1, 71, 0)"
      And slider thumb "Maximum" has transform "matrix(1, 0, 0, 1, 213, 0)"
      When the application sets an overshooting slider spring
      And the user clicks slider value <click> beside thumb "<thumb>"
      Then slider thumb "<thumb>" has value <value>
      When slider thumb "<thumb>" reaches its spring overshoot
      Then the range track stays clear of slider thumb "<thumb>" at endpoint <value>
      When slider thumb "<thumb>" reaches its inward rebound
      Then no terminal track reappears beyond slider thumb "<thumb>" at endpoint <value>
      When slider thumb "<thumb>" completes its spring
      Then slider thumb "<thumb>" has no transform transition
      When the application sets slider thumb "<thumb>" to value <next>
      Then slider thumb "<thumb>" has a 4 pixel handle and 6 pixel track gaps

      Examples:
        | thumb   | click | value | next |
        | Minimum | 4     | 0     | 25   |
        | Maximum | 98    | 100   | 75   |

    Scenario: Small pointer movement preserves a track-click spring

      Given an animated slider with stop indicators
      When the slider renders
      And the application customizes slider spring motion
      And the user presses the slider track at value 77
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" and its track use the spatial spring
      When the user moves the held slider pointer to value 78
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" and its track use the spatial spring
      When the user releases the slider pointer
      Then slider thumb "Volume" and its track use the spatial spring

    Scenario: Dragging to another stop interrupts a track-click spring

      Given an animated slider with stop indicators
      When the slider renders
      And the application customizes slider spring motion
      And the user presses the slider track at value 77
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" and its track use the spatial spring
      When the user moves the held slider pointer to value 86
      Then slider thumb "Volume" has value 90
      And slider thumb "Volume" immediately stops its transform transition
      And the slider track immediately stops its position transition
      And slider thumb "Volume" immediately snaps to value 90
      When the user releases the slider pointer

    Scenario: A range thumb springs to a stop indicator

      Given an animated range slider with stop indicators
      When the slider renders
      Then slider thumb "Maximum" has transform "matrix(1, 0, 0, 1, 213, 0)"
      When the application customizes slider spring motion
      And the user clicks slider value 90 beside thumb "Maximum"
      Then slider thumb "Maximum" has value 90
      And slider thumb "Maximum" and its track use the spatial spring

    Scenario: Reduced motion prevents stop-indicator snapping animation

      Given a single slider with attributes 'discrete step="10"' and value 50
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the user clicks slider value 77 beside thumb "Volume"
      Then slider thumb "Volume" has value 80
      And slider thumb "Volume" has no transform transition
      And the slider track immediately stops its position transition

    Scenario: Keyboard changes do not animate between stop indicators

      Given an animated slider with stop indicators
      When the slider renders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 60
      And slider thumb "Volume" has no transform transition

    Scenario: Keyboard input interrupts a pointer spring

      Given an animated slider with stop indicators
      When the slider renders
      And the application customizes slider spring motion
      And the user clicks slider value 77 beside thumb "Volume"
      Then slider thumb "Volume" and its track use the spatial spring
      When the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 90
      And slider thumb "Volume" immediately stops its transform transition
      And slider thumb "Volume" immediately snaps to value 90

  Rule: Layout remains correct after resizing and DOM movement

    Scenario: Changing direction updates positioning and subsequent input

      Given a single slider
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application changes slider direction to "rtl"
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, -142, 0)"
      When the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 49
      When the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" has value 80
      When the application changes slider direction to "ltr"
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 227.2, 0)"
      When the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 81

    Scenario: Hidden sliders initialize using resize-delivered dimensions

      Given a hidden slider with measurement monitoring
      When the slider renders
      And the application reveals the slider
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application sets slider thumb "Volume" to value 75
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 213, 0)"
      When the application makes the slider vertical with height 300
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 0, -213)"
      And the slider did not synchronously measure its layout

    Scenario: Thumb sizing and slider resizing work after reconnection

      Given a single slider
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application sets slider thumb width to 12
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 138, 0)"
      When the application sets slider width to 420
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 198, 0)"
      When the application moves the slider to another container
      And the application sets slider thumb width to 20
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 194, 0)"

    Scenario: Pointer coordinates refresh after movement and transformation

      Given a single slider
      When the slider renders
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      When the application moves and scales the slider
      And the user clicks slider value 80 beside thumb "Volume"
      Then slider thumb "Volume" has value 80

    Scenario: A reconnected slider handles input once

      Given a single slider
      When the slider renders
      And the application observes slider events
      And the application moves the slider to another container
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then slider thumb "Volume" has value 51
      And the slider events are "beforeinput,input,change"

    Scenario: Moving a thumb to another slider refreshes ownership and semantics

      Given two sliders with different bounds and orientations
      When the slider renders
      And the application moves the volume thumb to the second slider
      Then the first slider tracks no thumbs
      And the empty slider has no visible track or tick marks
      And the second slider tracks the volume thumb
      And slider thumb "Volume" exposes minimum 10, maximum 90, and value 50
      And slider thumb "Volume" exposes orientation "vertical"
      When the application observes events on both sliders
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowUp"
      Then slider thumb "Volume" has value 55
      And the first slider has no input events
      And the second slider events are "beforeinput,input,change"

    Scenario: Removing a range thumb restores single-thumb bounds

      Given a range slider
      When the slider renders
      And the application removes slider thumb "Maximum"
      Then slider thumb "Minimum" exposes minimum 0, maximum 100, and value 25
      When the user focuses slider thumb "Minimum"
      And the user presses slider key "End"
      Then slider thumb "Minimum" has value 100

    Scenario: Adding a range thumb updates neighbor bounds

      Given a single slider
      When the slider renders
      And the application adds a maximum thumb with value 75
      Then slider thumb "Volume" exposes minimum 0, maximum 75, and value 50
      And slider thumb "Maximum" exposes minimum 50, maximum 100, and value 75
      When the application sets slider thumb "Maximum" to value 90
      Then slider thumb "Volume" exposes minimum 0, maximum 90, and value 50
      When the user focuses slider thumb "Volume"
      And the user presses slider key "End"
      Then slider thumb "Volume" has value 90
      And slider thumb "Maximum" exposes minimum 90, maximum 100, and value 90

  Rule: A centered slider draws the active track between its midpoint and a single thumb

    Scenario Outline: The active track follows the thumb on either side of the midpoint
      Given a centered slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      Then the active slider track spans 87 to 148 pixels from the minimum end
      And the inactive slider track at the end spans 152 to 300 pixels from the minimum end
      And the slider has 2 tick marks
      When the application sets slider thumb "Volume" to value 0
      Then the active slider track is not visible
      When the user clicks slider value 50 beside thumb "Volume"
      Then slider thumb "Volume" has value 50
      And the active slider track spans 152 to 213 pixels from the minimum end
      And the inactive slider track at the start spans 0 to 148 pixels from the minimum end

      Examples:
        | orientation | direction |
        | horizontal  | ltr       |
        | horizontal  | rtl       |
        | vertical    | ltr       |

    Scenario: The active track disappears as an animated thumb crosses the midpoint
      Given an animated stepped slider
      When the slider renders
      And the application centers the slider with a linear animation starting at 25
      Then the active slider track spans 87 to 148 pixels from the minimum end
      When the user clicks slider value 75 beside thumb "Volume"
      And the slider animation is paused halfway
      Then slider thumb "Volume" has transform "matrix(1, 0, 0, 1, 142, 0)"
      And the active slider track is not visible

    Scenario: Two thumbs take precedence and removing one restores the centered track
      Given a single slider with attributes "centered" and value 25
      When the slider renders
      Then the active slider track spans 87 to 148 pixels from the minimum end
      When the application adds a maximum thumb with value 75
      Then the active slider track spans 87 to 213 pixels from the minimum end
      When the application removes slider thumb "Maximum"
      Then the active slider track spans 87 to 148 pixels from the minimum end
      When the application disables centered mode
      Then the active slider track spans 0 to 71 pixels from the minimum end

    Scenario: Discrete ticks inside the centered track use the active color
      Given a single slider with attributes 'centered discrete min="-100" max="100" step="25"' and value -50
      When the slider renders
      Then the slider has 9 tick marks
      And only slider tick 4 uses the active color
      When the application sets slider thumb "Volume" to value 50
      Then only slider tick 6 uses the active color

    Scenario Outline: The midpoint edge stays fixed while dragging
      Given a centered slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the application sets the slider minimum size to 201 pixels
      Then dragging on each side keeps the centered track midpoint stable

      Examples:
        | orientation | direction |
        | horizontal  | ltr       |
        | horizontal  | rtl       |
        | vertical    | ltr       |
        | vertical    | rtl       |

  Rule: Track edges follow the changing handle width

    Scenario Outline: A pressed thumb preserves its track gaps and leaves no sliver at the ends
      Given a customized <kind> slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the application customizes slider thumb "Volume" dimensions
      Then slider thumb "Volume" has a 12 pixel handle and 8 pixel track gaps
      When the user starts dragging slider thumb "Volume"
      Then slider thumb "Volume" has a 2 pixel handle and 8 pixel track gaps
      When the user moves the slider drag to value 0
      Then the slider has no track beyond the thumb at the minimum
      When the user moves the slider drag to value 100
      Then the slider has no track beyond the thumb at the maximum
      When the user releases the slider drag
      And the application sets slider thumb "Volume" to value 25
      Then slider thumb "Volume" has a 12 pixel handle and 8 pixel track gaps

      Examples:
        | kind     | orientation | direction |
        | single   | horizontal  | ltr       |
        | single   | horizontal  | rtl       |
        | single   | vertical    | ltr       |
        | centered | horizontal  | ltr       |
        | centered | horizontal  | rtl       |
        | centered | vertical    | ltr       |

    Scenario: Keyboard focus adjusts each range thumb independently
      Given a range slider
      When the slider renders
      And the application customizes slider thumb "Minimum" dimensions
      And the application customizes slider thumb "Maximum" dimensions
      And the application sets slider thumb "Maximum" width to 18 pixels
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Minimum" has a 2 pixel handle and 8 pixel track gaps
      And slider thumb "Maximum" has a 18 pixel handle and 8 pixel track gaps
      When the user presses slider key "Tab"
      Then slider thumb "Minimum" has a 12 pixel handle and 8 pixel track gaps
      And slider thumb "Maximum" has a 2 pixel handle and 8 pixel track gaps

    Scenario Outline: The opposite range edge stays still while pressing and dragging
      Given a range slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the application sets the slider track length to 201 pixels
      Then pressing and dragging the minimum thumb keeps the maximum track gap stable

      Examples:
        | orientation | direction |
        | horizontal  | ltr       |
        | horizontal  | rtl       |
        | vertical    | ltr       |

    Scenario: Track gaps remain aligned throughout the handle transition
      Given a single slider with attributes '' and value 25
      When the slider renders
      And the application customizes slider thumb "Volume" dimensions
      And the application slows the slider handle transition
      And the user starts dragging slider thumb "Volume"
      Then the slider track gaps follow the narrowing handle
      When the user releases the slider drag

    Scenario: Track gaps stay aligned during an animated track click
      Given an animated single slider at value 25
      When the slider renders
      And the application customizes slider thumb "Volume" dimensions
      Then clicking the slider track keeps the gaps aligned throughout the jump

    Scenario: Dragging interrupts a track-click animation without expanding the gap
      Given an animated single slider at value 25
      When the slider renders
      And the application customizes slider thumb "Volume" dimensions
      Then interrupting a track click with a drag keeps the gaps aligned

    Scenario: Dragging the upper range thumb interrupts its track-click animation
      Given an animated range slider
      When the slider renders
      Then interrupting an upper-thumb track click keeps the track aligned

    Scenario: Removing an animating thumb cancels its transition
      Given an animated range slider
      When the slider renders
      Then removing an animating upper thumb stops its motion

    Scenario: Disabling a focused thumb restores its handle and track gaps
      Given a single slider with attributes '' and value 25
      When the slider renders
      And the application customizes slider thumb "Volume" dimensions
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Volume" has a 2 pixel handle and 8 pixel track gaps
      When the application disables the slider
      Then slider thumb "Volume" has a 12 pixel handle and 8 pixel track gaps

  Rule: Value labels follow each thumb's interaction state

    Scenario: Hovering the track does not reveal labels and thumb hover is independent

      Given a labelled range slider
      When the slider renders
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label
      When the user hovers the slider track at value 50 beside thumb "Minimum"
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label
      When the user hovers slider thumb "Minimum"
      Then slider thumb "Minimum" shows its value label
      And slider thumb "Maximum" hides its value label
      When the user hovers slider thumb "Maximum"
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" shows its value label
      When the user moves the pointer away from the slider
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label

    Scenario: Keyboard focus reveals only the focused thumb label

      Given a labelled range slider
      When the slider renders
      And the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Minimum" shows its value label
      And slider thumb "Maximum" hides its value label
      When the user presses slider key "Tab"
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" shows its value label
      When the user presses slider key "Tab"
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label

    Scenario: Pointer focus alone does not keep a label visible

      Given a single slider with attributes 'labelled' and value 50
      When the slider renders
      And the user clicks slider value 80 beside thumb "Volume"
      And the user moves the pointer away from the slider
      Then slider thumb "Volume" is focused
      And slider thumb "Volume" hides its value label

    Scenario: A track press keeps the selected thumb label visible while dragging outside

      Given a single slider with attributes 'labelled' and value 50
      When the slider renders
      And the user presses the slider track at value 80
      Then slider thumb "Volume" shows its value label
      When the user moves the held pointer outside the slider
      Then slider thumb "Volume" shows its value label
      When the user releases the slider pointer
      And the user moves the pointer away from the slider
      Then slider thumb "Volume" hides its value label

    Scenario: Dragging a range thumb reveals only its own label

      Given a labelled range slider
      When the slider renders
      And the user starts dragging slider thumb "Minimum"
      Then slider thumb "Minimum" shows its value label
      And slider thumb "Maximum" hides its value label
      When the user moves the held pointer outside the slider
      Then slider thumb "Minimum" shows its value label
      And slider thumb "Maximum" hides its value label
      When the user releases the slider pointer
      And the user moves the pointer away from the slider
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label

    Scenario: Disabled thumbs show labels only on hover

      Given a labelled range slider with a disabled maximum thumb
      When the slider renders
      And the user hovers slider thumb "Maximum"
      Then slider thumb "Maximum" shows its value label
      And slider thumb "Minimum" hides its value label
      When the user moves the pointer away from the slider
      Then slider thumb "Maximum" hides its value label
      When the user focuses the control before the slider
      And the user presses slider key "Tab"
      Then slider thumb "Minimum" shows its value label
      When the application disables the slider
      Then slider thumb "Minimum" hides its value label
      And slider thumb "Maximum" hides its value label
      When the user hovers slider thumb "Minimum"
      Then slider thumb "Minimum" shows its value label
      And slider thumb "Maximum" hides its value label

    Scenario: Labels remain opt-in and update while the thumb is hovered

      Given a single slider
      When the slider renders
      And the user hovers slider thumb "Volume"
      Then slider thumb "Volume" hides its value label
      When the application enables slider labels
      Then slider thumb "Volume" shows its value label
      When the application disables slider labels
      Then slider thumb "Volume" hides its value label

  Rule: Labels and forms reflect thumb values

    Scenario: Display formatting updates the floating label

      Given a single slider with attributes 'labelled' and value 50
      When the slider renders
      And the application formats slider values as percentages
      And the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then the slider floating label is "51%"

    Scenario: A thumb contributes its value to a form

      Given a slider in a form with value 30
      When the slider renders
      Then the slider form value is "30"
      When the user focuses slider thumb "Volume"
      And the user presses slider key "ArrowRight"
      Then the slider form value is "31"

    Scenario: Moving a slider between forms updates form association

      Given a slider in a form with value 30
      When the slider renders
      And the application moves the slider into the second form
      Then the original form has no slider value
      And the second form slider value is "30"

    Scenario: A range slider submits both current values and resets both defaults

      Given a range slider in a form
      When the slider renders
      Then the range form contains minimum "25" and maximum "75"
      When the user focuses slider thumb "Minimum"
      And the user presses slider key "ArrowRight"
      And the user focuses slider thumb "Maximum"
      And the user presses slider key "ArrowLeft"
      Then the range form contains minimum "26" and maximum "74"
      And slider thumb "Minimum" exposes minimum 0, maximum 74, and value 26
      And slider thumb "Maximum" exposes minimum 26, maximum 100, and value 74
      When the user resets the range form
      Then the range form contains minimum "25" and maximum "75"
      And slider thumb "Minimum" exposes minimum 0, maximum 75, and value 25
      And slider thumb "Maximum" exposes minimum 25, maximum 100, and value 75
      And slider thumb "Minimum" has transform "matrix(1, 0, 0, 1, 71, 0)"
      And slider thumb "Maximum" has transform "matrix(1, 0, 0, 1, 213, 0)"

    Scenario: Reset after reconnection restores both range thumb defaults

      Given a range slider in a form
      When the slider renders
      And the user focuses slider thumb "Minimum"
      And the user presses slider key "ArrowRight"
      And the user focuses slider thumb "Maximum"
      And the user presses slider key "ArrowLeft"
      Then the range form contains minimum "26" and maximum "74"
      When the application reconnects the range slider
      And the user resets the range form
      Then the range form contains minimum "25" and maximum "75"
      And slider thumb "Minimum" exposes minimum 0, maximum 75, and value 25
      And slider thumb "Maximum" exposes minimum 25, maximum 100, and value 75

    Scenario: Invalid sizes fall back to extra-small

      Given a single slider with attributes 'size="bogus"' and value 50
      When the slider renders
      Then the slider size is "extra-small"

  Rule: Interior track corners are rounded independently of the outer ends

    Scenario Outline: Single and range tracks follow the slider axis
      Given a <kind> slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      Then the active track corner radii are "<active>"
      And the start and end inactive track corner radii are "<start>" and "<end>"

      Examples:
        | kind   | orientation | direction | active          | start           | end             |
        | single | horizontal  | ltr       | 8px 2px 2px 8px | 8px 2px 2px 8px | 2px 8px 8px 2px |
        | single | horizontal  | rtl       | 2px 8px 8px 2px | 2px 8px 8px 2px | 8px 2px 2px 8px |
        | single | vertical    | rtl       | 2px 2px 8px 8px | 2px 2px 8px 8px | 8px 8px 2px 2px |
        | range  | horizontal  | ltr       | 2px             | 8px 2px 2px 8px | 2px 8px 8px 2px |
        | range  | vertical    | ltr       | 2px             | 2px 2px 8px 8px | 8px 8px 2px 2px |

    Scenario: Custom segment shapes take precedence over the default inner radius
      Given a single slider
      When the slider renders
      And the application sets a 5px inside radius and a custom active track shape
      Then the active track corner radii are "7px 1px 3px 9px"
      And the start and end inactive track corner radii are "8px 5px 5px 8px" and "5px 8px 8px 5px"

    Scenario Outline: Centered track corners follow the inside radius
      Given a centered slider with orientation "<orientation>" and direction "<direction>"
      When the slider renders
      And the application sets the slider inside radius to 8 pixels
      Then both ends of the centered active track are "rounded"
      When the application sets the slider inside radius to 0 pixels
      Then both ends of the centered active track are "square"

      Examples:
        | orientation | direction |
        | horizontal  | ltr       |
        | horizontal  | rtl       |
        | vertical    | ltr       |
        | vertical    | rtl       |

  Rule: Two inset icons change content as the thumb passes them

    Scenario Outline: Icons hide under the thumb and reserve its footprint at the ends

      Given an inset icon slider with orientation "<orientation>" and direction "<direction>"
      When the inset icon slider renders
      And the application records the inset icon positions
      Then the "leading" inset icon shows "leading" on "active" track
      And the "trailing" inset icon shows "trailing-inactive" on "inactive" track
      And the inset icons are upright and padded 10 pixels from the track ends
      And the inset icons do not add accessible images
      When the inset icon slider value becomes 5
      Then the "leading" inset icon is hidden
      When the inset icon slider value becomes 2
      Then the "leading" inset icon shows "leading-inactive" on "inactive" track
      And the "leading" inset icon reserves its endpoint thumb footprint
      When the inset icon slider value becomes 5
      Then the "leading" inset icon is hidden
      When the inset icon slider value becomes 15
      Then the "leading" inset icon shows "leading" on "active" track
      When the inset icon slider value becomes 95
      Then the "trailing" inset icon is hidden
      When the inset icon slider value becomes 98
      Then the "trailing" inset icon shows "trailing" on "active" track
      And the "trailing" inset icon reserves its endpoint thumb footprint
      When the inset icon slider value becomes 95
      Then the "trailing" inset icon is hidden
      When the inset icon slider value becomes 85
      Then the "trailing" inset icon shows "trailing-inactive" on "inactive" track
      And the inset icons remain at their recorded positions

      Examples:
        | orientation | direction |
        | horizontal  | ltr       |
        | horizontal  | rtl       |
        | vertical    | ltr       |
        | vertical    | rtl       |

    Scenario: Inactive content falls back to the default icon

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application removes the "trailing" inactive icon
      Then the "trailing" inset icon shows "trailing" on "inactive" track
      When the application adds the trailing inactive icon
      Then the "trailing" inset icon shows "trailing-inactive" on "inactive" track

    Scenario: Icons change content when the active track reaches an endpoint

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the inset icon slider value becomes 0
      Then the "leading" inset icon shows "leading-inactive" on "inactive" track
      When the inset icon slider value becomes 100
      Then the "trailing" inset icon shows "trailing" on "active" track

    Scenario: Endpoint spacing follows a customized thumb footprint

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the inset icon slider value becomes 0
      And the application sets slider thumb width to 12
      Then the "leading" inset icon reserves its endpoint thumb footprint
      And the "leading" inset icon shows "leading-inactive" on "inactive" track

    Scenario: Icons only show when the track can fit their size and padding

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application sets the inset icon slider length to 79 pixels
      Then the "leading" inset icon is hidden
      When the application sets the inset icon slider length to 80 pixels
      Then the "leading" inset icon shows "leading" on "active" track
      When the application sets the inset icon padding to 11 pixels
      Then the "leading" inset icon is hidden
      When the application sets the inset icon padding to 10 pixels
      Then the "leading" inset icon shows "leading" on "active" track
      When the application sets the inset icon size to 22 pixels
      Then the "leading" inset icon is hidden
      When the application sets the inset icon slider length to 84 pixels
      Then the "leading" inset icon shows "leading" on "active" track

    Scenario: Icons hide when the track is too thin and recover after resizing

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application sets the inset icon slider size to "extra-small"
      Then the "leading" inset icon is hidden
      And the "trailing" inset icon is hidden
      When the application sets the inset icon slider size to "medium"
      Then the "leading" inset icon shows "leading" on "active" track

    Scenario Outline: Range and centered sliders render inactive icons

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      And the inset icon slider uses "<mode>" mode
      When the inset icon slider renders
      Then the "leading" inset icon shows "leading-inactive" on "inactive" track
      And the "trailing" inset icon shows "trailing-inactive" on "inactive" track

      Examples:
        | mode     |
        | range    |
        | centered |

    Scenario: Icons inherit enabled and disabled tick colors

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      Then the inset icon colors match the enabled tick colors
      When the application disables the inset icon slider
      Then the inset icon colors match the disabled tick colors

    Scenario: Icons survive disconnecting and reconnecting the slider

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application reconnects the inset icon slider
      And the inset icon slider value becomes 0
      Then the "leading" inset icon shows "leading-inactive" on "inactive" track

    Scenario: Icons follow the animated thumb rather than its target value

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application records the inset icon positions
      And the inset icon slider starts an animated click to the maximum
      Then the "trailing" inset icon is hidden
      And the inset icons remain at their recorded positions
      When the inset icon animation finishes
      Then the "trailing" inset icon shows "trailing" on "active" track
      And the "trailing" inset icon reserves its endpoint thumb footprint

    Scenario: Fallback icons follow changes to the default content

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      When the inset icon slider renders
      And the application removes the "trailing" inactive icon
      And the application changes the default trailing icon
      Then the "trailing" inset icon shows "updated" on "inactive" track

    Scenario Outline: Icons hide stop dots and discrete indicators until all icons are removed

      Given an inset icon slider with orientation "horizontal" and direction "ltr"
      And the inset icon slider has attributes '<attributes>'
      When the inset icon slider renders
      Then all inset slider stop indicators are hidden
      When the application removes all inset icons
      Then the inset slider stop indicators return

      Examples:
        | attributes         |
        |                    |
        | discrete step="10" |

    Scenario Outline: Icon padding follows theme spacing unless explicitly overridden

      Given an inset icon slider with orientation "<orientation>" and direction "ltr"
      When the inset icon slider renders
      And the application sets the slider spacing token to 12 pixels
      Then the inset icons are upright and padded 12 pixels from the track ends
      When the application sets the inset icon padding to 14 pixels
      Then the inset icons are upright and padded 14 pixels from the track ends
      When the application sets the slider spacing token to 16 pixels
      Then the inset icons are upright and padded 14 pixels from the track ends

      Examples:
        | orientation |
        | horizontal  |
        | vertical    |

  Rule: Slider direction follows its local context

    Scenario: Sliders in different direction scopes respond independently
      Given two sliders in opposite direction scopes
      When the user presses "ArrowRight" on the "Left" scoped slider
      Then the "Left" scoped slider value is 51
      When the user presses "ArrowRight" on the "Right" scoped slider
      Then the "Right" scoped slider value is 49
      When the "Left" slider scope changes to "rtl"
      And the "Right" slider scope changes to "ltr"
      Then the "Left" scoped slider direction is "rtl"
      And the "Right" scoped slider direction is "ltr"

    Scenario Outline: Automatic direction follows the nearest language instead of content
      Given a slider in an automatic "<element>" direction scope
      When the slider renders
      Then the scoped slider direction is "ltr"
      When the automatic slider direction text changes to "Arabic"
      Then the scoped slider direction is "ltr"
      When the slider scope's language changes to "ar"
      Then the scoped slider direction is "rtl"
      When the slider scope's language changes to "en"
      Then the scoped slider direction is "ltr"
      When the slider scope's direction attribute changes to "rtl"
      Then the scoped slider direction is "rtl"
      When the slider scope's language changes to "en"
      Then the scoped slider direction is "rtl"

      Examples:
        | element |
        | div     |
        | bdi     |

    Scenario: Automatic direction falls back to the browser language for an empty language
      Given a slider in an automatic "div" direction scope
      When the slider renders
      And the slider scope's language changes to ""
      And the browser language changes to "ar"
      Then the scoped slider direction is "rtl"
      When the browser language changes to "en"
      Then the scoped slider direction is "ltr"

    Scenario: Missing direction falls back to the browser language
      Given a slider in an Arabic-language direction scope
      When the slider renders
      And the document direction is removed
      And the browser language changes to "en"
      Then the scoped slider direction is "ltr"
      When the browser language changes to "ar"
      Then the scoped slider direction is "rtl"
      When the slider reconnects
      Then the scoped slider direction is "rtl"
      When the slider scope's direction attribute changes to "ltr"
      Then the scoped slider direction is "ltr"
      When the browser language changes to "en"
      And the browser language changes to "ar"
      Then the scoped slider direction is "ltr"
      When the slider scope's direction attribute is removed
      Then the scoped slider direction is "rtl"

    Scenario: Direction follows attributes rather than language or CSS
      Given a slider in an Arabic-language direction scope
      When the slider renders
      Then the scoped slider direction is "ltr"
      When the slider scope's CSS direction changes to "rtl"
      Then the scoped slider direction is "ltr"
      When the slider scope's direction attribute changes to "rtl"
      Then the scoped slider direction is "rtl"
      When the slider scope's CSS direction changes to "ltr"
      Then the scoped slider direction is "rtl"

    Scenario: Invalid direction attributes inherit from the nearest valid ancestor
      Given a slider with an invalid direction inside a right-to-left scope
      When the slider renders
      Then the scoped slider direction is "rtl"
      When the slider scope's direction attribute changes to "LtR"
      Then the scoped slider direction is "ltr"
      When the slider scope's direction attribute changes to "invalid"
      Then the scoped slider direction is "rtl"

    Scenario: A moved slider adopts its new ancestor's direction
      Given a single slider
      When the slider renders
      Then the scoped slider direction is "ltr"
      When the slider moves to a right-to-left scope
      Then the scoped slider direction is "rtl"

    Scenario: A slider follows the direction of its shadow slot
      Given a slider in a shadow slot
      When the slider renders
      And the application creates the slider shadow slot
      Then the scoped slider direction is "rtl"
      When the slider shadow slot direction changes to "ltr"
      Then the scoped slider direction is "ltr"
