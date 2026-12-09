Feature: Number field
  Number fields provide numeric values with native number input behavior.

  Scenario: Numeric values participate in forms and reset
    Given a number field with an initial value in a form
    When the number field renders
    Then numeric value changes and form reset synchronize immediately

  Scenario: Native constraints use numeric properties and the initial step base
    Given a number field with numeric constraints
    When the number field renders
    Then the number field reports native range and step validity

  Scenario: Numeric attributes use standard number conversion
    Given a clearable number field in a form
    When the number field renders
    Then numeric attributes use standard conversion and retain the step base

  Scenario: Invalid numeric constraints use native behavior
    Given a clearable number field in a form
    When the number field renders
    Then invalid numeric constraints do not restrict the field

  Scenario: Number field APIs work before connection and before the first update
    Given a clearable number field in a form
    When the number field renders
    Then a new number field synchronizes validity and values before rendering

  Scenario: Step methods use native number input behavior
    Given a number field with numeric constraints
    When the number field renders
    Then stepping updates the numeric value and form without editing events

  Scenario: Step buttons respect constraints and dispatch editing events
    Given a number field with numeric constraints
    When the number field renders
    Then the step buttons update the form and respect constraints and canceled edits

  Scenario: Step button icons can be customized
    Given a number field with custom step icons
    When the number field renders
    Then the custom icons retain step button behavior and restore the defaults when removed

  Scenario: Step buttons support arbitrary decimal values
    Given a clearable number field in a form
    When the number field renders
    Then the step buttons change arbitrary decimals by one within the bounds

  Scenario: Step buttons respect disabled and readonly states
    Given a clearable number field in a form
    When the number field renders
    Then the step buttons support keyboard activation and respect disabled and readonly states

  Scenario: Incomplete input survives rendering and can be completed
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then the incomplete number remains invalid and can be completed after a rerender

  Scenario: Incomplete input can be cleared
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then clearing removes the incomplete entry and reports the clear events

  Scenario: An incomplete number keeps its label floated after blur
    Given a clearable number field in a form
    When the number field renders
    And the user starts an incomplete negative number
    Then blurring preserves the incomplete entry and its floated label

  Scenario: Native input events and cancellation are forwarded
    Given a clearable number field in a form
    When the number field renders
    Then the number field forwards editing events and supports canceling beforeinput

  Scenario: Readonly and disabled fields retain native form behavior
    Given a clearable number field in a form
    When the number field renders
    Then readonly and disabled states control editing, validation, and submission

  Scenario: Enter submits a number field form
    Given a number field with a submit button
    When the number field renders
    Then pressing Enter submits the form with its numeric value

  Scenario: A second numeric field blocks implicit submission without a submit button
    Given two number fields in a form without a submit button
    When the number field renders
    Then pressing Enter does not submit the form

  Scenario Outline: Custom text-like controls block implicit submission together
    Given a form with a "<first>" and a "<second>" control
    When the number field renders
    Then pressing Enter in the first control does not submit the form

    Examples:
      | first        | second           |
      | number-field | text-field       |
      | text-field   | number-field     |
      | number-field | date-field       |
      | number-field | date-input       |
      | text-field   | date-field       |
      | text-field   | date-input       |

  Scenario: Non-text-like custom controls do not block implicit submission
    Given a number field with a textarea, select, and checkbox
    When the number field renders
    Then pressing Enter submits the form without a submit button

  Scenario Outline: Custom controls can opt in to blocking implicit submission
    Given a clearable number field in a form
    When the number field renders
    Then a custom form control with its blocker property set to "<marker>" causes submission to be "<submitted>"

    Examples:
      | marker | submitted |
      | true   | no        |
      | false  | yes       |

  Rule: Number fields synchronize form lifecycle state

    Scenario: A disabled fieldset controls submission and validation
      Given a required number field in a disabled fieldset
      When the number field renders
      Then the fieldset controls the number field's form state

    Scenario: Reset works before the first render
      Given a clearable number field in a form
      When the number field renders
      Then a newly connected number field resets its initial value before rendering

    Scenario: Form data and validity update immediately
      Given a clearable number field in a form
      When the number field renders
      Then number field changes immediately update form data and form validity

    Scenario: Autofill synchronizes a number field without an input event
      Given a required clearable number field in a form
      When the number field renders
      And the browser autofills the number field input without an input event
      Then the number field value, form data, validity and label reflect the autofilled number
      When the browser clears the number field input's autofill state and value
      Then the number field value, form data, validity and label reflect the empty number

  Rule: Number field implicit submission validates forms

    Scenario Outline: Enter validates before submitting the number field
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter reports the invalid number field and submits when valid

      Examples:
        | submitter |
        | native    |
        | m3e       |
        | none      |

    Scenario Outline: Validation overrides allow an invalid number field to submit
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter submits the invalid number field without validation

      Examples:
        | submitter         |
        | form-novalidate   |
        | button-novalidate |
        | m3e-novalidate    |
        | none-novalidate   |

    Scenario Outline: Enter validates other controls from the number field
      Given a required number field with a "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then another invalid control prevents number field submission

      Examples:
        | submitter |
        | native    |
        | none      |

    Scenario: Number field submission respects cancellation and modifiers
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then canceled and modified Enter and disabled or canceled buttons do not submit the number field form

    Scenario: A custom validity error prevents number field submission
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then custom validity prevents number field submission until cleared

    Scenario: An incomplete number prevents implicit submission
      Given a required number field with a "native" implicit submitter
      When the number field implicit submission form renders
      Then an incomplete number prevents submission until complete

    Scenario Outline: Number field Enter uses an externally associated submitter
      Given a required number field with an external "<submitter>" implicit submitter
      When the number field implicit submission form renders
      Then Enter submits the number field form using the external submitter

      Examples:
        | submitter |
        | native    |
        | image     |

