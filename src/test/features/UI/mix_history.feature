@mixhistory @complete
Feature: MSO Mix History
#======== Batch ==================================================================
# Mix History Page to see Open and Closed batches
# Mix More scenarios with RO and without RO
# Split Batch End to End scenario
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
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |
      | PRINT LABEL     |

  Scenario: Verifying completed batch with buttons when user clicks on mix batch in open batches tab
    When I choose Mix History from the sidebar
    And I click on mix batch on "929239" open batches
    Then I should see "Completed Mix" for the formula "101958100"
    Then I should be seeing following buttons on Batch page
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |

  Scenario: Selecting an open batch loads create batch page with mix ratio
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"
#==================================================================================
    # split batch scenarios
#==================================================================================

  Scenario: Split batch with default 2 repair orders and verify total amount and text
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    And I click on Split Batch button
    Then I should see "Split Batch Amount" modal with following buttons
      | Buttons           |
      | ADD ANOTHER RO#   |
      | CANCEL            |
      | REMOVE ALL SPLITS |
      | CONFIRM           |
    And I choose "first" repair order combobox and enter amount "10"
    And I choose "second" repair order combobox and enter amount "20"
    When I click confirm button
    Then I should see total amount as "30.00"
    And I should see "2 Orders Splitting Amount" text

  Scenario: Split batch button is disabled when there are unfilled ROs and Amounts
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    And I click on Split Batch button
    Then I should see "Split Batch Amount" modal with following buttons
      | Buttons           |
      | ADD ANOTHER RO#   |
      | CANCEL            |
      | REMOVE ALL SPLITS |
      | CONFIRM           |
    And I choose "first" repair order combobox and enter amount "10"
    And I choose "second" repair order combobox and enter amount "20"
    When I click add another RO# button
    Then I should see another RO combobox with Amount and remove row symbol
    And I should see confirm button is disabled

  Scenario: Verify application booth(when there is only one active) is selected by default when user clicks on mix batch in open batches tab
    Given I visit the mso home page
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    When I see application booth edit field
    Then the single active booth is preselected in the booth field

  Scenario: Verify application booth(when there is more than one active) is selected by default when user clicks on mix batch in open batches tab
    Given I visit the mso home page
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    When I see application booth edit field
    Then the application booth field editable
    When I click on application booth edit field
    And I see multiple booths
    And I select application booth as "A2"
#==================================================================================
