@desktop @batch
Feature: Cancelled Batch
#======== Batch ================================================================== 
# View Batch Details for a Cancelled Batch T13204
# Cancel single open batches from Mix History T13460
# Verify user able to select Multiple open batches from Mix History to Cancel T13460 (Do not confirm cancel)
#==================================================================================

  Background:
    Given I navigate to "batch/mix-history/cancelled"
    Then I should see a "Mix History" heading

  Scenario: View Batch Details for a Cancelled Batch T13204
    When I click the "Cancelled Batches" tab
    Then there is at least one "CANCELLED" batch
    When I select the "View Details" "link" for batch number "931239"
    And I wait for complete details page to load
    Then I should see a "Cancelled Mix" heading
    Then I should be seeing following buttons visible
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |
      | PRINT LABEL     |

  Scenario: Cancel single open batches from Mix History T13460
    When I click the "Open Batches" tab
    Then there is at least one "OPEN" batch
    Then I should see "cancel" button is disabled
    When I select the checkbox for batch number "929239"
    Then I should see "cancel" button is enabled
    When I cancel my batch
    Then I should not see "batch number" "929239" in the table
    And I click the "Cancelled Batches" tab
    Then I should see "batch number" "929239" in the table
    When I select the "View Details" "button" for batch number "929239"
    Then I should see a "Completed Mix" heading

  Scenario: Verify user able to select Multiple open batches from Mix History to Cancel T13460 (Do not confirm multi cancel)
    When I click the "Open Batches" tab
    Then there is at least one "OPEN" batch
    Then I should see "cancel" button is disabled
    When I click the "Select all rows" checkbox
    Then I should see "cancel" button is enabled
    When I cancel my batch
    Then I should not see "batch number" "929239" in the table
    And I click the "Cancelled Batches" tab
    Then I should see "batch number" "929239" in the table
