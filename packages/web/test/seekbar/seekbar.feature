Feature: Seekbar

  Scenario: Keyboard seeking follows local direction changes
    Given a seekbar with attributes "value='50' max='100'"
    When the seekbar renders
    And the seekbar's surrounding direction is "rtl"
    And the user presses seekbar key "ArrowRight"
    Then the seekbar value is 49
    When the seekbar's surrounding direction is "ltr"
    And the user presses seekbar key "ArrowRight"
    Then the seekbar value is 50

  Scenario: Accessible buffered timeline geometry
    Given a seekbar with attributes "value='28' buffer-value='70' max='100'"
    When the seekbar renders
    Then the seekbar exposes minimum 0, maximum 100, and value 28
    And the seekbar tracks align with played position 28 and buffered position 70

  Scenario Outline: Buffered progress is distinguishable in either theme
    Given a seekbar with attributes "value='28' buffer-value='70'"
    When the seekbar renders
    And the seekbar uses the "<scheme>" color scheme
    Then the buffered track contrasts with the active and remaining tracks
    And the remaining track matches the progress indicator track

    Examples:
      | scheme   |
      | fallback |
      | light    |
      | dark     |

  Scenario: Customizing the buffered track color
    Given a seekbar with attributes "value='28' buffer-value='70'"
    When the seekbar renders
    And the application sets the buffered track color to "rgb(12, 34, 56)"
    Then the buffered track color is "rgb(12, 34, 56)"

  Scenario Outline: Disabled track colors match the slider
    Given a seekbar with attributes "disabled value='28' buffer-value='70'"
    When the seekbar renders
    And the seekbar uses the "<scheme>" color scheme
    Then the disabled seekbar colors match the slider with the default buffer

    Examples:
      | scheme   |
      | fallback |
      | light    |
      | dark     |

  Scenario: A custom buffer color remains available when disabled
    Given a seekbar with attributes "disabled value='28' buffer-value='70'"
    When the seekbar renders
    And the application sets the buffered track color to "rgb(12, 34, 56)"
    Then the disabled seekbar colors match the slider with the custom buffer
    When the seekbar is enabled
    Then the buffered track color is "rgb(12, 34, 56)"

  Scenario: Customizing disabled track colors and opacities
    Given a seekbar with attributes "disabled value='28' buffer-value='70'"
    When the seekbar renders
    And the application customizes the seekbar's disabled colors and opacities
    Then the seekbar uses the custom disabled colors and opacities
    When the seekbar is enabled
    Then the seekbar uses its enabled colors

  Scenario: The default disabled buffer follows the disabled active color
    Given a seekbar with attributes "disabled value='28' buffer-value='70'"
    When the seekbar renders
    And the application sets the disabled active color to "rgb(200, 20, 30)"
    Then the disabled buffer is "rgb(200, 20, 30)" at 19% opacity

  Scenario: Customizing the minimum seekbar width
    Given a seekbar with attributes "value='28'"
    When the seekbar renders
    And the application sets the seekbar width to 100 pixels
    Then the seekbar is 200 pixels wide
    When the application sets the minimum seekbar width to 120 pixels
    Then the seekbar is 120 pixels wide
    When the application sets the seekbar width to 300 pixels
    Then the seekbar is 300 pixels wide
    When the application clears the minimum seekbar width
    And the application sets the seekbar width to 100 pixels
    Then the seekbar is 200 pixels wide

  Scenario Outline: Changing track thickness updates the played track
    Given a seekbar with attributes "variant='<variant>' value='50' buffer-value='75'"
    When the seekbar renders
    Then the played track thickness is 4 pixels
    When the application sets the track thickness to 10 pixels
    Then the played track thickness is 10 pixels
    When the application sets the track thickness to 2 pixels
    Then the played track thickness is 2 pixels

    Examples:
      | variant |
      | flat    |
      | wavy    |

  Scenario: Changing handle gap updates played track geometry
    Given a seekbar with attributes "value='50' buffer-value='75'"
    When the seekbar renders
    Then the seekbar tracks align with played position 50 and buffered position 75
    When the application sets the handle gap to 2 pixels
    Then the played track ends 2 pixels before the handle

  Scenario: Seeking beyond the buffered position
    Given a seekbar with attributes "value='20' buffer-value='40'"
    When the seekbar renders
    And the user seeks to 80
    Then the seekbar value is 80
    And the seekbar events are "beforeinput,input,change"

  Scenario: Playback updates do not interrupt scrubbing
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user starts seeking to 60
    And the application updates the seekbar value to 25
    Then the seekbar exposes minimum 0, maximum 100, and value 60
    When the user finishes seeking
    Then the seekbar value is 60
    And the seekbar events are "beforeinput,input,change"

  Scenario: Canceling a user value change
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And seekbar value changes are prevented
    And the user seeks to 80
    Then the seekbar value is 20
    And the seekbar events are "beforeinput"

  Scenario: Keyboard seeking with fractional steps and endpoints
    Given a seekbar with attributes "min='10' max='12' step='0.5' value='10'"
    When the seekbar renders
    And the user presses seekbar key "ArrowRight"
    Then the seekbar value is 10.5
    When the user presses seekbar key "End"
    Then the seekbar value is 12
    When the user presses seekbar key "Home"
    Then the seekbar value is 10

  Scenario Outline: Fractional keyboard increments produce accurate values
    Given a seekbar with attributes "max='200000000000' step='<step>' value='<value>'"
    When the seekbar renders
    And the user presses seekbar key "<key>"
    Then the seekbar accessible value is "<expected>"

    Examples:
      | step | value        | key        | expected       |
      | 0.1  | 0.2          | ArrowRight | 0.3            |
      | 0.1  | 0.3          | ArrowLeft  | 0.2            |
      | 0.1  | 100000000000 | ArrowRight | 100000000000.1 |
      | 1e-8 | 2e-8         | ArrowRight | 3e-8           |
      | 0.07 | 0.2          | PageUp     | 0.9            |

  Scenario: Releasing unrelated keys does not commit a keyboard seek
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user holds seekbar key "Shift"
    And the user holds seekbar key "ArrowRight"
    And the user releases seekbar key "Shift"
    Then the seekbar is seeking
    And the seekbar events are "beforeinput,input"
    When the user releases seekbar key "ArrowRight"
    Then the seekbar is not seeking
    And the seekbar events are "beforeinput,input,change"

  Scenario: A keyboard seek commits after all seek keys are released
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user holds seekbar key "ArrowRight"
    And the user holds seekbar key "ArrowUp"
    And the user releases seekbar key "ArrowRight"
    Then the seekbar is seeking
    And the seekbar events are "beforeinput,input,beforeinput,input"
    When the user releases seekbar key "ArrowUp"
    Then the seekbar is not seeking
    And the seekbar value is 22
    And the seekbar events are "beforeinput,input,beforeinput,input,change"

  Scenario: Losing focus commits a held keyboard seek
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user holds seekbar key "ArrowRight"
    And the seekbar loses focus
    Then the seekbar is not seeking
    And the seekbar events are "beforeinput,input,change"
    When the user releases seekbar key "ArrowRight"
    Then the seekbar events are "beforeinput,input,change"

  Scenario: Page keys seek by ten increments and clamp to the endpoints
    Given a seekbar with attributes "min='10' max='80' step='3' value='50'"
    When the seekbar renders
    And the user presses seekbar key "PageUp"
    Then the seekbar value is 80
    When the user presses seekbar key "PageDown"
    Then the seekbar value is 50
    When the user presses seekbar key "PageDown"
    Then the seekbar value is 20
    When the user presses seekbar key "PageDown"
    Then the seekbar value is 10

  Scenario: Right-to-left seeking
    Given a seekbar with attributes "value='50'"
    And the seekbar direction is right-to-left
    When the seekbar renders
    And the user presses seekbar key "ArrowRight"
    Then the seekbar value is 49
    When the user seeks to 80
    Then the seekbar value is 80

  Scenario: Disabled seeking
    Given a seekbar with attributes "disabled value='20'"
    When the seekbar renders
    And the user seeks to 80
    Then the seekbar value is 20
    And the seekbar is disabled and not in the tab order
    And the seekbar events are ""

  Scenario: A stationary wave under reduced motion
    Given a seekbar with attributes "variant='wavy' playing value='28'"
    When the seekbar renders
    Then the seekbar active track is wavy
    And the seekbar wave does not move
    When the application pauses the seekbar
    Then the seekbar active track is flat

  Scenario: Animated playback and seeking transitions
    Given a seekbar with attributes "variant='wavy' playing value='28'"
    And the seekbar allows motion
    When the seekbar renders
    Then the seekbar wave moves
    When the user starts seeking to 60
    Then the seekbar active track is flat
    When the user finishes seeking
    Then the seekbar active track is wavy

  Scenario: Playback animation pauses offscreen and resumes
    Given a seekbar with attributes "variant='wavy' playing value='28'"
    And the seekbar allows motion
    When the seekbar renders
    Then the seekbar wave moves
    When the seekbar moves offscreen
    Then the seekbar wave does not move
    When the application updates the seekbar value to 35
    Then the seekbar exposes minimum 0, maximum 100, and value 35
    When the seekbar returns onscreen
    Then the seekbar wave moves

  Scenario: An empty duration has stable geometry
    Given a seekbar with attributes "min='0' max='0' value='20' variant='wavy' playing"
    When the seekbar renders
    And the user seeks to 80
    Then the seekbar exposes minimum 0, maximum 0, and value 0
    And the seekbar events are ""

  Scenario: Continuous pointer seeking and cancellation
    Given a seekbar with attributes "step='0' value='20'"
    When the seekbar renders
    And the user starts seeking to 33.25
    Then the seekbar value is 33.25
    When the pointer seek is canceled
    Then the seekbar value is 20
    And the seekbar accessible value is "20"
    And the seekbar events are "beforeinput,input"
    And the seekbar is not seeking

  Scenario: Canceling a standalone seek restores the latest playback update
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user starts seeking to 60
    And the application updates the seekbar value to 25
    And the user moves the seek to 80
    And the pointer seek is canceled
    Then the seekbar value is 25
    And the seekbar accessible value is "25"
    And the seekbar events are "beforeinput,input,beforeinput,input"
    And the seekbar is not seeking

  Scenario: A playback update matching the preview is restored after cancellation
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user starts seeking to 60
    And the application updates the seekbar value to 60
    And the user moves the seek to 80
    And the pointer seek is canceled
    Then the seekbar value is 60
    And the seekbar events are "beforeinput,input,beforeinput,input"

  Scenario: Reconnecting a seekbar
    Given a seekbar with attributes "variant='wavy' playing value='28'"
    And the seekbar allows motion
    When the seekbar renders
    And the seekbar is removed and reconnected
    Then the seekbar wave moves
    When the user seeks to 80
    Then the seekbar value is 80
    And the seekbar events are "beforeinput,input,change"

  Scenario Outline: Responsive flattening when playback is interrupted
    Given a seekbar with attributes "variant='wavy' playing value='28'"
    And the seekbar allows motion
    And the seekbar animation clock is paused
    When the seekbar renders
    And playback is interrupted by <action>
    Then the seekbar wave flattens promptly

    Examples:
      | action  |
      | pausing |
      | seeking |

  Scenario Outline: Binding audio and video timelines
    Given a seekbar bound to <kind>
    When the seekbar renders
    Then the seekbar exposes minimum 0, maximum 100, and value 20
    And the seekbar buffer value is 70
    And the seekbar accessible time is "0:20 / 1:40"
    And the seekbar is attached to media "media"
    And the seekbar events are ""

    Examples:
      | kind  |
      | audio |
      | video |

  Scenario: Attaching media before the first update
    Given a seekbar bound to audio
    When the seekbar renders
    And a new seekbar attaches media with unknown duration before its first update
    Then the seekbar is attached to media "media"
    And the seekbar is disabled and not in the tab order
    When the bound media duration becomes 100
    Then the seekbar exposes minimum 0, maximum 100, and value 20
    And the seekbar tab index is "0"

  Scenario: Media playback state and position synchronization
    Given a seekbar bound to video
    When the seekbar renders
    And the bound media starts playing
    Then the seekbar playing state is true
    When the bound media waits for data
    Then the seekbar playing state is false
    When the bound media starts playing
    Then the seekbar playing state is true
    When the bound media advances to 35
    Then the seekbar value is 35
    And the seekbar accessible time is "0:35 / 1:40"
    When the bound media ends
    Then the seekbar playing state is false
    And the seekbar value is 100
    And the seekbar events are ""

  Scenario: Buffered progress follows the range containing playback
    Given a seekbar bound to video
    When the seekbar renders
    And the bound media has buffered ranges from 0 to 30 and 40 to 80
    Then the seekbar buffer value is 30
    When the bound media advances to 40
    Then the seekbar buffer value is 80
    When the bound media advances to 90
    Then the seekbar buffer value is 0
    And the seekbar events are ""

  Scenario: Committing a seek beyond buffered media
    Given a seekbar bound to audio
    When the seekbar renders
    And the user seeks to 80
    Then media "media" has playback position 80
    And the seekbar events are "beforeinput,input,change"
    When the user presses seekbar key "ArrowLeft"
    Then media "media" has playback position 79

  Scenario: Previewing a seek without moving playback
    Given a seekbar bound to video
    When the seekbar renders
    And the user starts seeking to 60
    And the bound media advances to 25
    Then media "media" has playback position 25
    And the seekbar exposes minimum 0, maximum 100, and value 60
    And the seekbar accessible time is "1:00 / 1:40"
    When the user finishes seeking
    Then media "media" has playback position 60
    And the seekbar value is 60

  Scenario: Keyboard preview remains stable during playback updates
    Given a seekbar bound to audio
    When the seekbar renders
    And the user holds seekbar key "ArrowRight"
    And the user repeats seekbar key "ArrowRight"
    And the bound media advances to 25
    Then media "media" has playback position 25
    And the seekbar value is 22
    And the seekbar accessible time is "0:22 / 1:40"
    And the seekbar events are "beforeinput,input,beforeinput,input"
    When the user releases seekbar key "ArrowRight"
    Then media "media" has playback position 22
    And the seekbar events are "beforeinput,input,beforeinput,input,change"

  Scenario: Canceling a media seek restores playback position
    Given a seekbar bound to video
    When the seekbar renders
    And the user starts seeking to 60
    And the bound media advances to 25
    And the pointer seek is canceled
    Then media "media" has playback position 25
    And the seekbar value is 25
    And the seekbar accessible time is "0:25 / 1:40"
    And the seekbar events are "beforeinput,input"

  Scenario: Preventing a media seek
    Given a seekbar bound to audio
    When the seekbar renders
    And seekbar value changes are prevented
    And the user seeks to 80
    Then media "media" has playback position 20
    And the seekbar events are "beforeinput"

  Scenario Outline: Media availability preserves the author disabled state
    Given a seekbar bound to video with attributes "<attributes>"
    When the seekbar renders
    And the bound media duration becomes unknown
    Then the seekbar is disabled and not in the tab order
    And the disabled seekbar colors match the slider with the default buffer
    When the bound media duration becomes live
    Then the seekbar is disabled and not in the tab order
    When the bound media duration becomes 200
    Then the seekbar author disabled state is <disabled>
    And the seekbar tab index is "<tabindex>"

    Examples:
      | attributes            | disabled | tabindex |
      | tabindex='3'          | false    | 3        |
      | disabled tabindex='3' | true     |          |

  Scenario: Changing targets and returning to standalone mode
    Given a seekbar bound to audio with attributes "value='7' max='50'"
    When the seekbar renders
    And the seekbar target becomes "second"
    Then the seekbar is attached to media "second"
    And the seekbar exposes minimum 0, maximum 200, and value 40
    When media "media" advances to 60
    Then the seekbar value is 40
    When the seekbar target is cleared
    Then the seekbar exposes minimum 0, maximum 50, and value 7
    And the seekbar has no generated accessible time
    When media "second" advances to 90
    Then the seekbar value is 7

  Scenario: Disconnecting and reconnecting a media-bound seekbar
    Given a seekbar bound to video with attributes "value='7' max='50'"
    When the seekbar renders
    And the media-bound seekbar is removed
    And media "media" advances to 30
    Then the removed seekbar value is 7
    When the media-bound seekbar is reconnected
    Then the seekbar value is 30
    And the seekbar is attached to media "media"

  Scenario: Clearing a target while attachment resolves
    Given a seekbar bound to audio with attributes "value='7' max='50'"
    When the seekbar renders
    And the seekbar target is cleared during attachment
    Then the seekbar has no attached media
    And the seekbar exposes minimum 0, maximum 50, and value 7

  Scenario: Preserving application-provided accessible text
    Given a seekbar bound to audio with attributes "aria-valuetext='Custom playback time'"
    When the seekbar renders
    And the bound media advances to 35
    Then the seekbar accessible time is "Custom playback time"

  Scenario: Rejecting a non-media target
    Given a seekbar bound to video
    When the seekbar renders
    And the seekbar target becomes "wrong"
    Then the seekbar is disabled and not in the tab order
    And the seekbar has no attached media

  Scenario: Media errors disable seeking without changing the author disabled state
    Given a seekbar bound to audio
    When the seekbar renders
    And the bound media encounters a network error
    Then the seekbar is disabled and not in the tab order
    And the seekbar author disabled state is false
    When the user seeks to 80
    Then media "media" has playback position 20
    And the seekbar events are ""
    When the bound media recovers from its error
    Then the seekbar tab index is "0"
    When the user seeks to 80
    Then media "media" has playback position 80
    And the seekbar events are "beforeinput,input,change"

  Scenario: Handle width changes while seeking
    Given a seekbar with attributes "value='20' buffer-value='90'"
    When the seekbar renders
    Then the seekbar handle is 4 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the user starts seeking to 60
    Then the seekbar handle is 2 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the user moves the pointer away from the seekbar
    Then the seekbar handle is 2 pixels wide
    When the user finishes seeking
    Then the seekbar handle is 4 pixels wide
    When the user seeks to 60
    Then the seekbar tracks maintain a 4 pixel gap around the handle
    When the application customizes the seekbar handle widths
    Then the seekbar handle is 8 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the user starts seeking to 60
    Then the seekbar handle is 3 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the user finishes seeking
    Then the seekbar handle is 8 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle

  Scenario: Handle width changes on keyboard focus but not when disabled
    Given a seekbar with attributes "value='20' buffer-value='90'"
    When the seekbar renders
    And the user tabs to the seekbar
    Then the seekbar handle is 2 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the application disables the seekbar
    Then the seekbar handle is 4 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    And the seekbar hides its focus indicator
    When the user starts seeking to 60
    Then the seekbar handle is 4 pixels wide
    When the user finishes seeking
    Then the seekbar handle is 4 pixels wide

  Scenario: Focus indicator follows keyboard rather than pointer interaction
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user tabs to the seekbar
    Then the seekbar shows its focus indicator
    When the user starts seeking to 60
    Then the seekbar retains pointer focus
    And the seekbar hides its focus indicator
    When the user presses seekbar key "ArrowRight"
    Then the seekbar hides its focus indicator
    When the user finishes seeking
    Then the seekbar hides its focus indicator
    When the user presses seekbar key "ArrowRight"
    Then the seekbar shows its focus indicator

  Scenario: Focus indicator width is independent of the pressed handle width
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user tabs to the seekbar
    Then the seekbar focus indicator is 4 pixels wide
    When the application customizes the seekbar handle widths
    Then the seekbar handle is 3 pixels wide
    And the seekbar focus indicator is 8 pixels wide
    When the application sets the pressed handle width to 6 pixels
    Then the seekbar handle is 6 pixels wide
    And the seekbar focus indicator is 8 pixels wide

  Scenario: The focus indicator uses shared focus ring tokens
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the application customizes the seekbar focus ring
    And the user tabs to the seekbar
    Then the seekbar shows its focus indicator
    And the seekbar focus ring uses the custom tokens
    When the application hides strong focus indicators
    Then the seekbar focus ring is not visible

  Scenario: The focus indicator continues working after reconnection
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the seekbar is removed and reconnected
    And the user tabs to the seekbar
    Then the seekbar shows its focus indicator

  Scenario: The focus indicator uses system colors
    Given a seekbar with attributes "value='20'"
    And forced colors are active
    When the seekbar renders
    And the user tabs to the seekbar
    Then the seekbar shows its focus indicator
    And the seekbar focus ring uses the system highlight color

  Scenario Outline: Forced colors distinguish played and buffered progress
    Given a seekbar with attributes "variant='<variant>' value='28' buffer-value='70'"
    And a linear progress indicator with variant "<variant>"
    And forced colors are active
    When the seekbar renders
    Then the seekbar played track and handle match the progress indicator
    And the seekbar buffer and remaining tracks match the progress indicator

    Examples:
      | variant |
      | flat    |
      | wavy    |

  Scenario: Disabled tracks retain their system colors
    Given a seekbar with attributes "disabled value='28' buffer-value='70'"
    And forced colors are active
    When the seekbar renders
    And the application customizes the seekbar's disabled colors and opacities
    Then the disabled seekbar tracks use system colors

  Scenario Outline: Enter and Space do not scroll or change the value
    Given a seekbar with attributes "<attributes>"
    When the seekbar renders
    And the user tabs to the seekbar
    And the page is scrollable
    And the user presses seekbar activation key "<key>"
    Then the activation key default action is prevented
    And the page has not scrolled
    And the seekbar value is 20
    And the seekbar events are ""

    Examples:
      | attributes          | key   |
      | value='20'          | Space |
      | value='20'          | Enter |
      | value='20' max='0'  | Space |

  Scenario: Tracks follow the handle while seeking right-to-left
    Given a seekbar with attributes "value='20' buffer-value='90'"
    And the seekbar direction is right-to-left
    When the seekbar renders
    And the user starts seeking to 60
    Then the seekbar handle is 2 pixels wide
    And the seekbar tracks maintain a 4 pixel gap around the handle
    When the user finishes seeking
    Then the seekbar tracks maintain a 4 pixel gap around the handle

  Scenario: Tracks follow the handle during its width transition
    Given a seekbar with attributes "value='20' buffer-value='90'"
    And the seekbar allows motion
    When the seekbar renders
    And the application customizes the seekbar handle widths
    Then the seekbar handle is 8 pixels wide
    When the seekbar handle transition is slowed
    And the user starts seeking to 60
    And the seekbar handle transition is paused halfway
    Then the seekbar handle is transitioning between 3 and 8 pixels
    And the seekbar tracks maintain a 4 pixel gap around the handle

  Scenario: Value labels are opt-in and only reveal on handle hover
    Given a seekbar with attributes "value='20'"
    When the seekbar renders
    And the user hovers the seekbar handle
    Then the seekbar hides its value label
    When the application enables seekbar labels
    Then the seekbar shows its value label
    And the seekbar value label is "20"
    When the user hovers the seekbar track at 80
    Then the seekbar hides its value label
    When the application updates the seekbar value to 30
    And the user hovers the seekbar handle
    Then the seekbar value label is "30"
    And the seekbar label is centered above the handle
    When the application disables seekbar labels
    Then the seekbar hides its value label

  Scenario: Keyboard focus and disabled handle hover follow slider label behavior
    Given a seekbar with attributes "labelled value='50'"
    When the seekbar renders
    And the user tabs to the seekbar
    Then the seekbar shows its value label
    When the user presses seekbar key "ArrowRight"
    Then the seekbar value label is "51"
    When the seekbar label appearance is recorded
    And the application disables the seekbar
    Then the seekbar hides its value label
    When the user hovers the seekbar handle
    Then the seekbar shows its value label
    And the seekbar label retains its enabled appearance
    And the disabled seekbar colors match the slider with the default buffer
    When the user moves the pointer away from the seekbar
    Then the seekbar hides its value label

  Scenario: Disabled labels remain readable in forced colors
    Given a seekbar with attributes "labelled disabled value='50'"
    And forced colors are active
    When the seekbar renders
    And the user hovers the seekbar handle
    Then the seekbar shows its value label
    And the disabled seekbar uses forced colors without dimming

  Scenario: Dragging outside keeps the label visible without persistent pointer focus
    Given a seekbar with attributes "labelled value='20'"
    When the seekbar renders
    And the user starts seeking to 80
    Then the seekbar shows its value label
    And the seekbar value label is "80"
    When the user moves the pointer away from the seekbar
    Then the seekbar shows its value label
    When the user finishes seeking
    And the user moves the pointer away from the seekbar
    Then the seekbar hides its value label
    And the seekbar retains pointer focus

  Scenario: Right-to-left labels follow the handle
    Given a seekbar with attributes "labelled value='28'"
    And the seekbar direction is right-to-left
    When the seekbar renders
    And the user hovers the seekbar handle
    Then the seekbar shows its value label
    And the seekbar label is centered above the handle
    When the user seeks to 80
    And the user hovers the seekbar handle
    Then the seekbar value label is "80"
    And the seekbar label is centered above the handle

  Scenario: Media labels show preview time and accommodate hours
    Given a seekbar bound to video with attributes "labelled"
    When the seekbar renders
    And the user hovers the seekbar handle
    Then the seekbar value label is "0:20"
    When the user starts seeking to 60
    And the bound media advances to 25
    Then the seekbar shows its value label
    And the seekbar value label is "1:00"
    When the pointer seek is canceled
    Then the seekbar value label is "0:25"
    When the bound media duration becomes 7200
    And the bound media advances to 3661
    And the user hovers the seekbar handle
    Then the seekbar value label is "1:01:01"
    And the seekbar label is centered above the handle
    And the seekbar value label fits its text

  Scenario: Custom label formatting does not replace accessible value text
    Given a seekbar with attributes "labelled value='50' aria-valuetext='Custom playback time'"
    When the seekbar renders
    And the application formats seekbar labels as percentages
    And the user presses seekbar key "ArrowRight"
    Then the seekbar value label is "51%"
    And the seekbar accessible time is "Custom playback time"
    When the application clears the seekbar label formatter
    Then the seekbar value label is "51"
