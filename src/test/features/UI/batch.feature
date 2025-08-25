@complete @batch
Feature: MSO Create Batch Mix
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Shared User Menu Options
#==================================================================================

  Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

  Scenario: Create Batch through formula compare
    Given I visit the formula search page
    When I search for 'Red'
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select two formulas to compare "101958100" "101936742"
    When I select compare formula
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    And I add Total Amount to Mix 100
    And I select UOM as "gal"
    When I click Mix Batch button
    Then I should see "Completed Mix" for the formula "101958100"
    And I save the batch id

  Scenario: Create Batch through formula search
    Given I visit the formula search page
    When I search for 'Red'
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select Details for "101958100" formula number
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

  Scenario: Shared User Menu Options and Logout
    Given I visit the formula search page
    When I click on Cody Painter user icon on right corner side
    Then I should see user menu options are My Profile, Support, Language, Logout
    When I choose 'Logout' from user menu
    Then I am on 'Painter Hub' page
