@e2e
Feature: MSO Create Batch Mix
#======== Batch ==================================================================
# Batch Management
#==================================================================================

  Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

  Scenario: Create Batch through formula compare
    Then I am on 'Painter Hub' page
    When I visit the formula search page
    And I search for 'Red'
    Then the formula results should be displayed
    When I compare the first two formulas
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    When I click on "record as mixed" button
    Then I verify the success message as "Completed Mix"

  Scenario: Create Batch through formula search
    Then I am on 'Painter Hub' page
    When I visit the formula search page
    And I search for 'Red'
    Then the formula results should be displayed
    And I select Mix Batch for "101958100" formula number
    Then I should see 'Mix Batch' text on create batch page
    When I click on "record as mixed" button
    Then I verify the success message as "Completed Mix"

  Scenario: Shared User Menu Options
    When I click on Cody Painter user icon on right corner side
    Then I should see user menu options are My Profile, Support, Language, Logout
