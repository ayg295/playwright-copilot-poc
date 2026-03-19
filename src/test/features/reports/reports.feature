@desktop @report
Feature: Reports
#======== Reports =================================================================
# Verify Reports Page Displays Correctly (GCP-17103)
# Verify VOC Report Date Field Validation (GCP-17103)
# Verify HAPs Report Date Field Validation (GCP-17103)
# Generate VOC Reports (GCP-17103)
# Generate HAPs Reports (GCP-17103)
#===================================================================================

  Background:
    Given I visit the paintiq home page
    When I click the "Reports" link on the sidebar
    Then I should be on the Reports page
  
  Scenario: Verify Reports Page Displays Correctly (GCP-17103)
    Then I should see a "Batch VOC Less Exempt Report" heading
    Then I should see a "Batch HAPs Report" heading
    Then I should see a Batch VOC From date field
    Then I should see a Batch VOC To date field
    Then I should see a Batch HAPs From date field
    Then I should see a Batch HAPs To date field

  Scenario: Verify VOC Report Date Field Validation (GCP-17103)
    When I enter a future date in the From field for VOC reports
    Then I should see a "Reports cannot be generated for future dates" message
    When I enter a VOC date before the From Date field in the To Date field 
    Then I should see a "From date must be on or before to date" message
    When I enter a VOC date range greater than 365 days
    Then I should see a "Please select a date range within one year" message

  Scenario: Verify HAPs Report Date Field Validation (GCP-17103)
    When I enter a future date in the From field for HAPs reports
    Then I should see a "Reports cannot be generated for future dates" message
    When I enter a HAPs date before the From Date field in the To Date field 
    Then I should see a "From date must be on or before to date" message
    When I enter a HAPs date range greater than 365 days
    Then I should see a "Please select a date range within one year" message

  Scenario: Generate VOC Reports (GCP-17103)
    When I enter a VOC date range within 365 days
    And I click the "Generate Report" button for VOC reports
    #Then I should see the VOC report generated successfully

  Scenario: Generate HAPs Reports (GCP-17103) 
    When I enter a HAPs date range within 365 days
    And I click the "Generate Report" button for HAPs reports
    #Then I should see the HAPs report generated successfully


    