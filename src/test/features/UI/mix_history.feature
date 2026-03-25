@mixhistory @complete
Feature: Mix History
#======== Batch ==================================================================
# Mix History Page to see Open and Closed batches
# Mix More scenarios with RO and without RO
# Split Batch End to End scenario
#==================================================================================

  Scenario: [T11249] I visit the Mix History page
    Given I visit the paintiq home page
    When I choose Mix History from the sidebar
    Then I should see a "Mix History" heading

  Scenario: [T11250] I verify the actions menu for a completed batch
    When I click Actions on "929239" complete batch
    Then I should be seeing following options on Batch page
      | Options            |
      | View Batch Details |
      | View Label         |

  Scenario: [T11251] I verify the actions menu and view batch details for a completed batch
    When I click Actions on "929239" complete batch
    Then I should be seeing following options on Batch page
      | Options            |
      | View Batch Details |
      | View Label         |
    When I click View Batch Details on "929239" complete batch
    Then I should be seeing "Completed Mix" Heading

  Scenario: [T11252] I click on mix more on completed batch without RO
    And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"

  Scenario: [T11253] I click on mix more on completed batch with RO and verifying mix more button exist on create batch page
    When I choose Mix History from the sidebar
    And I click on mix more on "929239" complete batch
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1" and RO '123456'
    And I add Total Amount to Mix 100
    And I click Mix Batch button
    Then I should be seeing "Completed Mix" Heading
    Then I should be seeing following buttons on Batch page
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |
      | PRINT LABEL     |

  Scenario: [T11254] Verifying completed batch with buttons when user clicks on mix batch in open batches tab
    When I choose Mix History from the sidebar
    And I click on mix batch on "929239" open batches
    Then I should be seeing "Completed Mix" Heading
    Then I should be seeing following buttons on Batch page
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |

  Scenario: [T11255] Selecting an open batch loads create batch page with mix ratio
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"
#==================================================================================
    # split batch scenarios
#==================================================================================

  Scenario: [T11256] Selecting a split batch loads from open batches and verify multiple ROs tabs on completed mix page
    Given I visit the paintiq home page
    When I choose Mix History from the sidebar
    And I click Mix Batch button on "Multiple Orders" as RO# in open batches
    Then I see multiple ROs tabs for the batches in view completed batch details section

  Scenario: [T11257] Split batch with default 2 repair orders and verify total amount and text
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

  Scenario: [T11258] Split batch button is disabled when there are unfilled ROs and Amounts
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

  Scenario: [T11259] User set one application booths as active
    Given I visit the paintiq home page
    When I click the "Settings" icon on the sidebar
    And I click on the formula & batch tab
    Then I should see application booths section
    And I make all application booths inactive
    And I make 1 application booths active

  Scenario: [T11260] Verify application booth(when there is only one active) is selected by default when user clicks on mix batch in open batches tab
    Given I visit the paintiq home page
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    When I see application booth edit field
    Then the single active booth is preselected in the booth field

  Scenario: [T11261] User sets three application booths as active
    Given I visit the paintiq home page
    When I click the "Settings" icon on the sidebar
    And I click on the formula & batch tab
    Then I should see application booths section
    And I make all application booths inactive
    And I make 3 application booths active

  Scenario: [T11262] Verify application booth(when there is more than one active) is selected by default when user clicks on mix batch in open batches tab
    Given I visit the paintiq home page
    When I choose Mix History from the sidebar
    And I click on edit batch details on "929239" open batches
    When I see application booth edit field
    Then the application booth field editable
    When I click on application booth edit field
    And I see multiple booths
    And I select application booth as "A2"
#==================================================================================

Scenario: Add a Batch Note on Mix History page
  Given I visit the paintiq home page
  When I click the "Mix History" link on the navbar
  Then I should be on the Completed Batches tab
  And there is at least one completed batch
  When I click the action button on a completed batch
  #Replace that step with one that specifies the order if an ID comes back in play
  And I click 'View Batch Notes' from the actions button dropdown
  Then I should see the Batch Notes flyout
  When I enter 1000 characters into the note input field 
  Then I should see 1000 characters in the note input field
  When I enter 999 characters into the note input field 
  Then I should see 999 characters in the note input field
  When I enter 1001 characters into the note input field 
  Then I should see 1000 characters in the note input field
  When I enter "This is a test note" into the note input field
  And I click the 'Save' button
  Then I should see "This is a test note" in the note field