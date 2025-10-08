@mixhistory @complete @single
Feature: MSO Mix History
#======== Batch ==================================================================
# Mix History Page to see Open and Closed batches
# Mix More scenarios with RO and without RO
#==================================================================================
  Scenario: I visit the Mix History page
    Given I visit the mso home page
    When I choose "Mix History" from the sidebar
    Then I should see 'Mix History' Heading

  Scenario: I verify the actions menu for a completed batch
    When I click Actions on "929239" complete batch
    Then I should see options are View Batch Details and View Label

  Scenario: I click on mix more on completed batch without RO
    And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"

  Scenario: I click on mix more on completed batch with RO
    When I choose "Mix History" from the sidebar
     And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1" and RO '123456'