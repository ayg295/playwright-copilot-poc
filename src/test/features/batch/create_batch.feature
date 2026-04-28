@desktop @batch @a11y 
Feature: Create Batch Mix
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Shared User Menu Options
#==================================================================================

  Background:
    Given I am on the PaintIQ home page
    And I select the "Search" from the left navigation menu
    When I search for 'Red'

  Scenario: [T11214] Create Batch through formula compare
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    When I compare the formulas "BARCELONA RED MET." and "BARCELONA RED MET.-1"
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    And I add Total Amount to Mix 100
    And I select UOM as "gal"
    When I click Mix Batch button
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11215] Create Batch through formula search
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I should see a "Create Batch Amount" heading
    Then I should be seeing the following formula details on Create Batch page
      | details                                             |
      | Formula Name: BARCELONA RED MET.                    |
      | Formula Number: 10492910                            |
      | Product: U9K - Ultra 9K® Waterborne Refinish System |
     # | Formula additives: TBD                              |
    When I make batch of 100 and "gal"
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11217] Verify Application Booth selection during Create Batch
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select Formula Result "Detail View"
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I see application booth edit field
    Then the application booth field is blank and editable
    And I select application booth as "A2"

  Scenario: GCP-18009 - Split Batch
    Given I create a batch of Barcelona Red Met
    Then I add Total Amount to Mix 100
    And I set UOM to "g"
    And I click the "Split Batch" button
    Then I should see a "heading" named "Split Batch"
    And I should see 2 split batch RO comboboxes
    And I should not see a "button" named "delete"
    When I click the "Add Row" button 8 times
    Then I should see 10 split batch RO comboboxes
    And I should see the "Add Row" button is disabled
    Then I click the first split batch RO combobox
    And I click the "466346" option
    And I enter "10" into the first split batch amount field
    Then I click the second split batch RO combobox
    And I click the "808239" option
    And I enter "10" into the second split batch amount field
    Then I click the third split batch RO combobox
    And I click the "768139" option
    And I enter "10" into the third split batch amount field
    Then I click the fourth split batch RO combobox
    And I click the "194631" option
    And I enter "10" into the fourth split batch amount field
    Then I click the fifth split batch RO combobox
    And I click the "652447" option
    And I enter "10" into the fifth split batch amount field
    Then I click the sixth split batch RO combobox
    And I click the "291981" option
    And I enter "10" into the sixth split batch amount field
    Then I click the seventh split batch RO combobox
    And I click the "461419" option
    And I enter "10" into the seventh split batch amount field
    Then I click the eighth split batch RO combobox
    And I click the "569960" option
    And I enter "10" into the eighth split batch amount field
    Then I click the ninth split batch RO combobox
    And I click the "995140" option
    And I enter "10" into the ninth split batch amount field
    Then I click the tenth split batch RO combobox
    And I click the "900823" option
    And I enter "10" into the tenth split batch amount field
    Then I click the "Confirm" button
    Then I should see a "heading" named "10 Orders Splitting Amount"
    When I click the "Split Batch" button
    And I click the "Remove Row" button on the second row
    Then I should see 9 split batch RO comboboxes
    Then I click the "Confirm" button
    Then I should see a "heading" named "9 Orders Splitting Amount"
    When I click the "Split Batch" button
    When I click the "Remove Row" button on the first row
    Then I should see 8 split batch RO comboboxes
    When I click the "delete" button on the first row 6 times
    Then I should see 2 split batch RO comboboxes
    Then I click the "Close" button
    Then I should not see a "heading" named "2 Orders Splitting Amount"