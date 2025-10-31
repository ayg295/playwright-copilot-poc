@mixhistory @complete @single
Feature: MSO Mix History
#======== Batch ==================================================================
# Mix History Page to see Open and Closed batches
# Mix More scenarios with RO and without RO
#==================================================================================
  Scenario: I visit the Mix History page
    Given I visit the mso home page
    When I choose Mix History from the sidebar
    Then I should see 'Mix History' Heading

  Scenario: I verify the actions menu for a completed batch
    When I click Actions on "929239" complete batch
    Then I should be seeing following options on Batch page
      | Options            |
      | View Batch Details |
      | View Label         |

  Scenario: I click on mix more on completed batch without RO
    And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"

  Scenario: I click on mix more on completed batch with RO and verifying mix more button exist on create batch page
    When I choose Mix History from the sidebar
    And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1" and RO '123456'
    And I add Total Amount to Mix 100
    And I click Mix Batch button
    Then I should see "Completed Mix" for the formula "101958100"
    Then I should be seeing following buttons on Batch page
      | Buttons            |
      | GO TO DASHBOARD    |
      | MIX MORE           |
      | PRINT BATCH TICKET |

    Scenario: I click on mix batch on open batches tab
    When I choose Mix History from the sidebar
    And I click on mix batch on "929239" open batches
    Then I should see "Completed Mix" for the formula "101958100"
    Then I should be seeing following buttons on Batch page
      | Buttons            |
      | GO TO DASHBOARD    |
      | MIX MORE           |

    Scenario: I click on edit batch details on open batches tab
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1" 
