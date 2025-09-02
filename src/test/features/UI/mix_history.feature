@mixhistory @complete
Feature: MSO Mix History
#======== Batch ==================================================================
# Mix History Page to see Open and Closed batches
#==================================================================================

  Scenario: I visit the Mix History page
    When I choose "Mix History" from the sidebar
    Then I should see 'Mix History' Heading
