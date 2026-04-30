@desktop @batch @a11y
Feature: Mix Batch
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Verify Application Booth selection during Create Batch
# Split batch with default 2 repair orders and verify total amount and text
# Split batch button is disabled when there are unfilled ROs and Amounts
# I Mix an existing open batch under Open Batches tab
# Selecting Edit for an open batch loads create batch page with mix ratio (if mix ratio available)
# Selecting a split batch loads from open batches and verify multiple ROs tabs on completed mix page
# Verify application booth(when there is only one active) is selected by default when user clicks on mix batch in open batches tab
# Verify application booth(when there is more than one active) is selected by default when user clicks on mix batch in open batches tab
#==================================================================================

  Background:
    Given I am on the PaintIQ home page
    And I apply the "enabledOneApplicationBoothWithAutoClose" settings

  Scenario: [T11214] Create Batch through formula compare
    And I select the "Search" from the left navigation menu
    When I search for 'Red'
    And I select Formula Result "Detail View"
    Then the formula results should be displayed
      | Product Quality                       | Color Name           | OEM    | Variant   | Coarseness |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.   | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-1 | Toyota | VARIANT 1 |          1 |
      | Ultra, 9K® Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-A | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |
    Given I select view details by color name "BARCELONA RED MET." from result
    When I compare the formulas "FIELD C" and "STANDARD"
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    And I wait for Create Batch page to load
    Then I should see the following batch formula details
      | field            | value                                                |
      | Formula Name     | BARCELONA RED MET.                                   |
      | Product Quality  | U9K - Ultra 9K® Waterborne Refinish System           |
      | Formula Comments | Transparent Color Use GSU #5 as Gray Shade Undercoat |
      | Standard         | BARCELONA RED MET.                                   |
    When I make batch of 10 and "gal"
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11215] Create Batch through formula search
    And I select the "Search" from the left navigation menu
    When I search for 'Red'
    And I select Formula Result "Detail View"
    Then the formula results should be displayed
      | Product Quality                       | Color Name           | OEM    | Variant   | Coarseness |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.   | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-1 | Toyota | VARIANT 1 |          1 |
      | Ultra, 9K® Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-A | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |
    And I select view details by color name "BARCELONA RED MET." from result
    When I select the "FIELD C" variant tile
    Then the formula drawer should be displayed
    When I click the "mix-a-batch" button
    And I wait for Create Batch page to load
    Then I should see the following batch formula details
      | field            | value                                                |
      | Formula Name     | BARCELONA RED MET.                                   |
      | Product Quality  | U9K - Ultra 9K® Waterborne Refinish System           |
      | Formula Comments | Transparent Color Use GSU #5 as Gray Shade Undercoat |
      | Standard         | BARCELONA RED MET.                                   |
    When I make batch of 10 and "gal"
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11217] Verify Application Booth selection during Create Batch
    When I navigate to "batch/create/123456"
    Then I see application booth edit field
    Then the application booth field is blank and editable
    And I select application booth as "A2"

  Scenario: [T11257] Split batch with default 2 repair orders and verify total amount and text
    And I navigate to "batch/create/123456"
    When I click the "Split Batch" button
    Then I should see "Split Batch" modal with following buttons
      | Buttons   |
      | + ADD ROW |
      | CLOSE     |
      | CONFIRM   |
    Then I should see "delete" button is hidden
    And I select "466346" as the "first" repair order with amount 10
    And I select "808239" as the "second" repair order with amount 20
    When I click the "confirm" button
    Then I should see total amount as "30.00"
    Then I should see a heading level 6 reading "2 Orders Splitting Amount"
@local
  Scenario: [T11258] Split batch button is disabled when there are unfilled ROs and Amounts
    And I navigate to "batch/create/123456"
    When I click the "Split Batch" button
    Then I should see "Split Batch" modal with following buttons
      | Buttons   |
      | + ADD ROW |
      | CONFIRM   |
      | CLOSE     |
    Then I should see "delete" button is hidden
    And I select "466346" as the "first" repair order with amount 10
    And I select "808239" as the "second" repair order with amount 20
    When I click the "Add Row" button 1 times
    Then I should see "delete" button is visible
    Then I should see 3 split batch RO comboboxes
    Then I should see "confirm" button is disabled

  Scenario: [T11254] I Mix an existing open batch under Open Batches tab
    Given I navigate to "batch/mix-history/open"
    Then there is at least one "OPEN" batch
    And I select the "Mix Batch" "button" for batch number "929239"
    When I make batch of 1 and "gal"
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading
    Then I should be seeing following buttons visible
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |
      | PRINT LABEL     |

  Scenario: [T11255] Selecting Edit for an open batch loads create batch page with mix ratio (if mix ratio available)
    Given I navigate to "batch/mix-history/open"
    Then there is at least one "OPEN" batch
    And I select the "Actions" "button" for batch number "929239"
    When I click the "Edit Batch Details" menuitem
    Then I am navigated to the create batch page with mix ratio "16 : 16 : 1"

  Scenario: [T11256] Selecting a split batch loads from open batches and verify multiple ROs tabs on completed mix page
    Given I navigate to "batch/mix-history/open"
    Then there is at least one "OPEN" batch
    And I click Mix Batch button on "Multiple Orders" as RO# in open batches
    Then I see multiple ROs tabs for the batches in view completed batch details section

  Scenario: [T11260] Verify application booth(when there is only one active) is selected by default when user clicks on mix batch in open batches tab
    Given I navigate to "batch/mix-history/open"
    Then there is at least one "OPEN" batch
    And I select the "Actions" "button" for batch number "929239"
    When I click the "Edit Batch Details" menuitem
    Then I see application booth edit field
    Then the single active booth is preselected in the booth field

  Scenario: [T11262] Verify application booth(when there is more than one active) is selected by default when user clicks on mix batch in open batches tab
    Given I navigate to "batch/mix-history/open"
    Then there is at least one "OPEN" batch
    And I apply the "enabledAllApplicationBoothWithAutoClose" settings
    And I select the "Actions" "button" for batch number "929239"
    When I click the "Edit Batch Details" menuitem
    Then I see application booth edit field
    When I click on application booth edit field
    Then I see multiple application booths
    And I select application booth as "A2"

  Scenario: Split Batch into 10 ROs (GCP-18009)
    Given I create a batch of Barcelona Red Met
    When I click the "Split Batch" button
    Then I should see a "heading" named "Split Batch"
    Then I should see 2 split batch RO comboboxes
    Then I should not see a "button" named "delete"
    When I click the "Add Row" button 8 times
    Then I should see 10 split batch RO comboboxes
    Then I should see "Add Row" button is disabled
    When I select "466346" as the "first" repair order with amount 10
    And I select "808239" as the "second" repair order with amount 10
    And I select "768139" as the "third" repair order with amount 10
    And I select "194631" as the "fourth" repair order with amount 10
    And I select "652447" as the "fifth" repair order with amount 10
    And I select "291981" as the "sixth" repair order with amount 10
    And I select "461419" as the "seventh" repair order with amount 10
    And I select "569960" as the "eighth" repair order with amount 10
    And I select "995140" as the "ninth" repair order with amount 10
    And I select "900823" as the "tenth" repair order with amount 10
    When I click the "Confirm" button
    Then I should see a "heading" named "10 Orders Splitting Amount"
    When I click the "Split Batch" button
    And I click the "delete" button on the second row
    Then I should see 9 split batch RO comboboxes
    Then I click the "Confirm" button
    Then I should see a "heading" named "9 Orders Splitting Amount"
    When I click the "Split Batch" button
    When I click the "delete" button on the first row
    Then I should see 8 split batch RO comboboxes
    When I click the "delete" button on the first row 6 times
    Then I should see 2 split batch RO comboboxes
    Then I click the "Close" button
    Then I should not see a "heading" named "2 Orders Splitting Amount"
