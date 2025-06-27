@single
Feature:MSO Formula Search
#======== Search ==================================================================
# Formula Search
#===================================================================================

  Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

  Scenario: I search and see formula results
    When I visit the formula search page
    And I search for 'Test'
    Then the formula results should be displayed

  Scenario: I compare formulas
    When I compare the first two formulas
    Then the compare formula modal should be displayed
    