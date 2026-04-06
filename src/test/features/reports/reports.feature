@desktop @report @a11y @local
Feature: Reports
#======== Reports =================================================================
# Verify Reports Page Displays Correctly (GCP-17103)
# Verify VOC Report Date Field Validation (GCP-17103)
# Verify HAPs Report Date Field Validation (GCP-17103)
# Generate VOC Reports (GCP-17103)
# Generate HAPs Reports (GCP-17103)
#===================================================================================

  Background:
    Given I navigate to "reports"
    Then I should be on the Reports page

  Scenario: [T12974] Verify Reports Page Displays Correctly (GCP-17103)
    Then I should see a "Batch VOC Less Exempt Report" heading
    Then I should see a "Batch HAPs Report" heading
    Then I should see a Batch VOC From date field
    Then I should see a Batch VOC To date field
    Then I should see a Batch HAPs From date field
    Then I should see a Batch HAPs To date field

  Scenario: [T12975] Verify VOC Report Date Field Validation (GCP-17103)
    When I enter a future date in the From field for VOC reports
    Then I should see a "Reports cannot be generated for future dates" message
    When I enter a VOC date before the From Date field in the To Date field
    Then I should see a "From date must be on or before to date" message
    When I enter a VOC date range greater than 365 days
    Then I should see a "Please select a date range within one year" message

  Scenario: [T12976] Verify HAPs Report Date Field Validation (GCP-17103)
    When I enter a future date in the From field for HAPs reports
    Then I should see a "Reports cannot be generated for future dates" message
    When I enter a HAPs date before the From Date field in the To Date field
    Then I should see a "From date must be on or before to date" message
    When I enter a HAPs date range greater than 365 days
    Then I should see a "Please select a date range within one year" message

  Scenario: [T12977] Generate VOC Reports (GCP-17103)
    When I enter a VOC date range within 365 days
    Then I click the "vocGenerateReports" button on the "Reports" page to download a file
    And I verify a file was downloaded

  Scenario: Generate HAPs Reports (GCP-17399) 
    When I enter a HAPs date range within 365 days
    Then I click the "hapsGenerateReports" button on the "Reports" page to download a file
    And I verify a file was downloaded
