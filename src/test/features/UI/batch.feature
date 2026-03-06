@complete @batch @mobile
Feature: Create Batch Mix
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Shared User Menu Options
#==================================================================================

  Scenario: [T11214] Create Batch through formula compare
    Given I visit the paintiq home page
    And I click the "Search" icon on the sidebar
    When I search for 'Red'
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    When I compare the formulas "BARCELONA RED MET." and "BARCELONA RED MET.-1"
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    And I add Total Amount to Mix 100
    And I select UOM as "gal"
    When I click Mix Batch button
    Then I should see "Completed Mix" for the formula "101958100"
    And I save the batch id

  Scenario: [T11215] Create Batch through formula search
    Given I click the "Search" icon on the sidebar
    When I search for 'Red'
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I should see 'Create Batch Amount' Heading
    Then I should be seeing the following formula details on Create Batch page
      | details                                             |
      | Formula Name: BARCELONA RED MET.                    |
      | Formula Number: 10492910                            |
      | Product: U9K - Ultra 9K® Waterborne Refinish System |
     # | Formula additives: TBD                              |
    When I make batch of 100 and "gal"
    Then I should see "Completed Mix" for the formula "101958100"
    And I save the batch id

  Scenario: [T11216] Shared User Menu Options and Logout
    Given I click the "Search" icon on the sidebar
    When I click on Cody Painter user icon on right corner side
    Then I should see user menu options are My Profile, Support, Language, Logout
    #When I choose 'Logout' from user menu
    #Then I am on 'Painter Hub' page

  Scenario: [T11217] Verify Application Booth selection during Create Batch
    Given I visit the paintiq home page
    And I click the "Search" icon on the sidebar
    When I search for 'Red'
    And I select Formula Result "Detail View"
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I see application booth edit field
    Then the application booth field is blank and editable
    And I select application booth as "A2"
