Feature: Progress indicators
  Linear and circular progress indicators communicate progress and activity.

  Rule: Offscreen indicators suspend animation work

    Scenario Outline: Animation resumes after leaving the viewport, being hidden, or reconnecting
      Given a "<kind>" progress indicator with attributes "<attributes> hidden"
      When the progress indicator renders
      Then the progress indicator animations are paused
      When the progress indicator visibility becomes "visible"
      Then the progress indicator animations are running
      When the progress indicator visibility becomes "offscreen"
      Then the progress indicator animations are paused
      When the application changes its value to 75
      Then the progress indicator animations are paused
      When the progress indicator visibility becomes "visible"
      Then the progress indicator animations are running
      When the progress indicator visibility becomes "hidden ancestor"
      Then the progress indicator animations are paused
      When the progress indicator visibility becomes "visible"
      Then the progress indicator animations are running
      When the progress indicator visibility becomes "reconnected"
      Then the progress indicator animations are running

      Examples:
        | kind     | attributes                                                      |
        | circular | indeterminate                                                   |
        | circular | variant='wavy' indeterminate                                    |
        | circular | variant='wavy' value='50'                                       |
        | linear   | mode='indeterminate' style='width: 200px'                       |
        | linear   | variant='wavy' mode='indeterminate' style='width: 200px'        |
        | linear   | variant='wavy' mode='query' style='width: 200px'                |
        | linear   | mode='buffer' value='25' buffer-value='50' style='width: 200px' |

    Scenario Outline: Starting a wave morph does not schedule an update during an update
      Given a "<kind>" progress indicator with attributes "variant='wavy' value='10' style='width: 200px'"
      When the progress indicator renders
      And the application changes its value while animation time advances
      Then the progress indicator wave continues to animate

      Examples:
        | kind     |
        | linear   |
        | circular |

  Rule: Matching indeterminate indicators can share a document timeline

    Scenario Outline: Synchronization is opt-in and resumes after interruptions
      Given a synchronized "<kind>" progress indicator with attributes "<attributes>"
      When the progress indicator renders
      And another matching progress indicator is added later
      Then the progress indicators animate independently
      When synchronization is enabled on the other progress indicator
      Then the progress indicators animate in sync
      When the other progress indicator is hidden and shown again
      Then the progress indicators animate in sync
      When the other progress indicator moves offscreen and back
      Then the progress indicators animate in sync
      When the other progress indicator leaves and returns to indeterminate motion
      Then the progress indicators animate in sync
      When the other progress indicator is reconnected
      Then the progress indicators animate in sync
      When synchronization is disabled on the other progress indicator
      And the other progress indicator leaves and returns to indeterminate motion
      Then the progress indicators animate independently

      Examples:
        | kind     | attributes                                               |
        | circular | indeterminate                                            |
        | circular | variant='wavy' indeterminate                             |
        | linear   | mode='indeterminate' style='width: 200px'                |
        | linear   | variant='wavy' mode='indeterminate' style='width: 200px' |
        | linear   | mode='query' style='width: 200px'                        |
        | linear   | variant='wavy' mode='query' style='width: 200px'         |

    Scenario Outline: Synchronization does not affect determinate or buffer motion
      Given a synchronized "<kind>" progress indicator with attributes "<attributes>"
      When the progress indicator renders
      And another matching synchronized progress indicator is added later
      Then the progress indicators animate independently

      Examples:
        | kind     | attributes                                                              |
        | circular | variant='wavy' value='50'                                               |
        | linear   | variant='wavy' mode='determinate' value='50' style='width: 200px'       |
        | linear   | mode='buffer' value='25' buffer-value='50' style='width: 200px'         |

  Rule: Progress indicators expose accessible progress values

    Scenario Outline: A determinate indicator exposes its progress
      Given a "<kind>" progress indicator with attributes "aria-label='Progress' value='40'"
      When the progress indicator renders
      Then the progress indicator is an accessible progressbar named "Progress"
      And the progress indicator has minimum 0, maximum 100 and current value 40

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A progress indicator honors a custom maximum
      Given a "<kind>" progress indicator with attributes "aria-label='Progress' value='5' max='10'"
      When the progress indicator renders
      Then the progress indicator has minimum 0, maximum 10 and current value 5

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A progress indicator starts at zero
      Given a "<kind>" progress indicator with attributes "aria-label='Progress'"
      When the progress indicator renders
      Then the progress indicator has minimum 0, maximum 100 and current value 0

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A progress indicator updates its accessible value
      Given a "<kind>" progress indicator with attributes "aria-label='Progress' value='10'"
      When the progress indicator renders
      And the application changes its value to 75
      Then the progress indicator has minimum 0, maximum 100 and current value 75

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: Changing value and maximum updates accessible and visual progress
      Given a "<kind>" progress indicator with attributes "aria-label='Progress' variant='wavy' value='25' max='100' style='width: 200px'"
      When the progress indicator renders
      Then the visual progress is 25 percent
      When the application changes its maximum to 125
      Then the progress indicator has minimum 0, maximum 125 and current value 25
      And the visual progress is 20 percent
      When the application changes its value to 50
      Then the progress indicator has minimum 0, maximum 125 and current value 50
      And the visual progress is 40 percent

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A progress indicator normalizes its appearance variant
      Given two "<kind>" progress indicators with valid and invalid variants
      When the progress indicator renders
      Then the valid variant is "wavy"
      And the invalid variant falls back to "flat"

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A hidden progress indicator is not displayed
      Given a hidden "<kind>" progress indicator
      When the progress indicator renders
      Then the progress indicator is hidden

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A circular wave initializes inside a closed expansion panel
      Given a circular wavy indicator in a closed expansion panel with mode "<mode>"
      When the progress indicator renders
      And the expansion panel opens
      Then the circular indicator renders valid geometry without SVG errors

      Examples:
        | mode          |
        | determinate   |
        | indeterminate |

  Rule: Linear progress modes report determinate state accurately

    Scenario Outline: Indeterminate and query modes omit the current value
      Given a linear progress indicator with mode "<mode>"
      When the progress indicator renders
      Then the progressbar has no current value

      Examples:
        | mode          |
        | indeterminate |
        | query         |

    Scenario: Returning to determinate mode restores the current value
      Given a linear progress indicator with mode "indeterminate" and value 40
      When the progress indicator renders
      And the application changes the linear mode to "determinate"
      Then the progressbar has current value 40

    Scenario Outline: Changing the value in an indeterminate linear mode does not expose progress
      Given a linear progress indicator with mode "<mode>"
      When the progress indicator renders
      And the application changes its value to 75
      Then the progressbar has no current value
      When the application changes the linear mode to "determinate"
      Then the progressbar has current value 75

      Examples:
        | mode          |
        | indeterminate |
        | query         |

    Scenario: Buffer mode retains the determinate current value
      Given a linear progress indicator with buffer mode, value 30 and buffer 60
      When the progress indicator renders
      Then the progressbar has current value 30

    Scenario: Changing buffer progress and maximum updates the buffer display
      Given a linear progress indicator with buffer mode, value 30 and buffer 60
      When the progress indicator renders
      And the application changes its maximum to 200
      Then the progress indicator has minimum 0, maximum 200 and current value 30
      And the visual progress is 15 percent
      And the buffer segment is 30 percent of the indicator width
      When the application changes its value to 50
      Then the progress indicator has minimum 0, maximum 200 and current value 50
      And the visual progress is 25 percent
      And the buffer segment is 30 percent of the indicator width
      When the application changes its buffer value to 120
      Then the progress indicator has minimum 0, maximum 200 and current value 50
      And the buffer segment is 60 percent of the indicator width

    Scenario: An invalid linear mode falls back to determinate
      Given a linear progress indicator with an invalid mode
      When the progress indicator renders
      Then the linear mode is "determinate"

  Rule: Progress indicators remain accessible after DOM movement

    Scenario Outline: Moving a determinate progress indicator preserves its accessible value
      Given a "<kind>" progress indicator with attributes "aria-label='Progress' value='65' max='80'"
      When the progress indicator renders
      And the application moves the progress indicator to another parent
      Then the progress indicator is an accessible progressbar named "Progress"
      And the progress indicator has minimum 0, maximum 80 and current value 65

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario: Moving an indeterminate circular indicator resumes its animation
      Given a wavy indeterminate circular progress indicator
      When the progress indicator renders
      And the application moves the progress indicator to another parent
      Then the circular indeterminate wave continues animating

    Scenario: The progress graphic is hidden from assistive technology
      Given a circular progress indicator with a label
      When the progress indicator renders
      Then the progress indicator is an accessible progressbar named "Loading"
      And the visual progress graphic is hidden from assistive technology

  Rule: Linear progress follows text direction

    Scenario Outline: Determinate and buffer progress starts at the inline start edge
      Given a linear progress indicator in "<mode>" mode and "<direction>" direction
      When the progress indicator renders
      Then the progress starts at the "<direction>" inline start edge

      Examples:
        | mode        | direction |
        | determinate | ltr       |
        | determinate | rtl       |
        | buffer      | ltr       |
        | buffer      | rtl       |

    Scenario Outline: Indeterminate and query progress reverses with direction
      Given a linear progress indicator in "<mode>" mode and "<direction>" direction
      When the progress indicator renders
      Then the "<mode>" animation follows the "<direction>" direction

      Examples:
        | mode          | direction |
        | indeterminate | ltr       |
        | indeterminate | rtl       |
        | query         | ltr       |
        | query         | rtl       |

    Scenario: A query animation follows local direction changes
      Given a linear progress indicator in "query" mode and "ltr" direction
      When the progress indicator renders
      And the progress indicator's surrounding direction is "rtl"
      Then the "query" animation follows the "rtl" direction
      When the progress indicator's surrounding direction is "ltr"
      Then the "query" animation follows the "ltr" direction

  Rule: Wavy indicators adapt to resizing and reconnection

    Scenario Outline: Resizing before and after a DOM move updates the indicator geometry
      Given a resizable wavy "<kind>" indeterminate progress indicator
      When the progress indicator renders
      Then its geometry matches a size of 100 pixels
      When the application resizes the progress indicator to 160 pixels
      Then its geometry matches a size of 160 pixels
      When the application moves the progress indicator to another parent
      And the application resizes the progress indicator to 220 pixels
      Then its geometry matches a size of 220 pixels
      And its indeterminate animation continues

      Examples:
        | kind     |
        | linear   |
        | circular |

    Scenario Outline: A hidden linear wave recovers its size without measuring width during rendering
      Given a hidden wavy linear indicator in "<mode>" mode
      When the progress indicator renders
      Then revealing and resizing the linear indicator updates its wave without synchronous width reads

      Examples:
        | mode          |
        | determinate   |
        | buffer        |
        | indeterminate |
        | query         |

  Rule: Circular indeterminate progress animates continuously

    Scenario: A wavy spinner completes its six-second sweep and rotation cycle
      Given a paused wavy indeterminate circular progress indicator
      When the progress indicator renders
      Then the wavy spinner follows its six-second sweep and rotation cycle

    Scenario: A flat indeterminate spinner follows a circular path
      Given a flat indeterminate circular progress indicator
      When the progress indicator renders
      Then the flat spinner path is circular

    Scenario: An indeterminate circular indicator omits its current value
      Given a circular progress indicator with value 40 and indeterminate state
      When the progress indicator renders
      Then the progressbar has no current value

    Scenario: Removing indeterminate state restores the current value
      Given a circular progress indicator with value 40 and indeterminate state
      When the progress indicator renders
      And the application removes indeterminate state
      Then the progressbar has current value 40

    Scenario: Changing the value while circular progress is indeterminate does not expose progress
      Given a circular progress indicator with value 40 and indeterminate state
      When the progress indicator renders
      And the application changes its value to 75
      Then the progressbar has no current value
      When the application removes indeterminate state
      Then the progressbar has current value 75

    Scenario: A wavy spinner stays synchronized across repeated wave wraps
      Given a paused wavy indeterminate circular progress indicator
      When the progress indicator renders
      Then the spinner wave and track endpoints stay synchronized across repeated wraps

    Scenario: Changing to the wavy variant and moving the spinner resumes motion
      Given a flat indeterminate circular progress indicator
      When the progress indicator renders
      And the application changes the circular variant to "wavy"
      And the application moves the progress indicator to another parent
      Then the wavy spinner resumes animating

  Rule: Wavy progress geometry remains continuous and contained

    Scenario: A linear wave is flat at low and near-complete values
      Given linear wavy indicators at values 5, 10, 50, 95 and 97
      When the progress indicator renders
      Then only the middle linear wave has a wavy path

    Scenario Outline: Thick linear segments retain rounded ends during motion
      Given a "linear" progress indicator with attributes "variant='<variant>' mode='<mode>' value='50' buffer-value='25' style='width: 200px; --m3e-linear-progress-indicator-thickness: 16px; --m3e-progress-indicator-color: red; --m3e-progress-indicator-track-color: blue'"
      When the progress indicator renders
      Then both ends of the active linear segment are rounded during motion

      Examples:
        | variant | mode          |
        | flat    | determinate   |
        | flat    | indeterminate |
        | wavy    | determinate   |
        | wavy    | buffer        |
        | wavy    | indeterminate |
        | wavy    | query         |

    Scenario: A linear wave advances by one wavelength per second
      Given a linear wavy progress indicator at value 50
      When the progress indicator renders
      Then its wave animation lasts one second

    Scenario Outline: A linear wave morphs between straight and wavy without snapping
      Given a paused linear wavy progress indicator in "<mode>" mode at value 10
      When the progress indicator renders
      Then its linear wave morphs over 500 milliseconds without changing its stroke or height

      Examples:
        | mode        |
        | determinate |
        | buffer      |

    Scenario: A jump to completion preserves the linear wave morph
      Given a paused linear wavy progress indicator in "determinate" mode at value 50
      When the progress indicator renders
      Then its linear wave smoothly flattens after jumping directly to completion

    Scenario: An interrupted linear morph resumes after moving the indicator
      Given a paused linear wavy progress indicator in "determinate" mode at value 50
      When the progress indicator renders
      Then its interrupted linear morph retargets from its current shape and resumes after moving

    Scenario Outline: Changing linear mode smoothly retargets its wave
      Given a paused linear wavy progress indicator in "determinate" mode at value 10
      When the progress indicator renders
      Then its linear wave smoothly morphs when switching to "<mode>" mode and back

      Examples:
        | mode          |
        | indeterminate |
        | query         |

    Scenario: Reducing configured linear amplitude keeps its morph contained
      Given a paused linear wavy progress indicator in "determinate" mode at value 50
      When the progress indicator renders
      Then reducing its configured amplitude smoothly flattens the linear wave without clipping

    Scenario: A circular wave is continuous and advances one wavelength per second
      Given a circular wavy progress indicator at value 50
      When the progress indicator renders
      Then its wave path is continuous and its animation lasts nine seconds

    Scenario: A circular rounded star has nine lobes and remains within its diameter
      Given a circular wavy progress indicator at value 50
      When the progress indicator renders
      Then its rounded star has nine lobes and the expected contained geometry

    Scenario: A circular wave morphs between circle and star without snapping
      Given a paused circular wavy progress indicator at value 10
      When the progress indicator renders
      Then its wave morphs between circle and star over 500 milliseconds without snapping

    Scenario: An interrupted circular wave morph retargets from its current shape
      Given a paused circular wavy progress indicator at value 50
      When the progress indicator renders
      Then its interrupted wave morph retargets from its current shape

    Scenario: Custom circular amplitude and wavelength remain contained
      Given circular wavy indicators with custom amplitude and wavelength
      When the progress indicator renders
      Then both rounded stars remain contained without folding

    Scenario: A wavy indeterminate spinner morphs amplitude while animating
      Given a paused wavy indeterminate circular progress indicator
      When the progress indicator renders
      Then its amplitude morphs while indeterminate motion continues

    Scenario: Rounded ends remain aligned as the determinate circular wave moves
      Given a circular wavy progress indicator at value 50
      When the progress indicator renders
      Then its rounded wave ends stay aligned during motion

    Scenario Outline: A circular wavy indicator preserves fractional stroke width
      Given a circular wavy indicator in "<mode>" mode with fractional stroke width
      When the progress indicator renders
      Then its track and active stroke retain the configured width
      When the application changes its stroke width to 8 pixels
      Then its track and active stroke retain the configured width

      Examples:
        | mode          |
        | determinate   |
        | indeterminate |

    Scenario: A zero-amplitude wavy spinner keeps animating after switching variants
      Given a flat indeterminate circular indicator with zero wavy amplitude
      When the progress indicator renders
      And the application changes the circular variant to "wavy"
      Then the circular wavy spinner has a curved path and continues animating

    Scenario: A circular wave is flat at low and near-complete values
      Given circular wavy indicators at values 5, 10, 50, 95 and 97
      When the progress indicator renders
      Then only the middle circular indicator has a wave path

  Rule: Progress completion keeps its layout stable

    Scenario Outline: A linear indicator keeps its width through completion and replay
      Given a paused linear progress control in a <width> pixel wide viewport
      When the completion control renders
      Then the linear indicator keeps its width and end position through completion and replay

      Examples:
        | width |
        | 360   |
        | 1280  |

  Rule: Thickness can be configured for both indicator shapes

    Scenario Outline: A shared thickness control updates linear and circular variants
      Given progress indicators with a shared thickness control in a <width> pixel wide viewport
      When the thickness control renders
      Then the shared thickness control changes both indicator shapes and variants

      Examples:
        | width |
        | 360   |
        | 1280  |
