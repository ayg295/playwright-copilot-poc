@e2e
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

  Scenario: I check the tile view
    When I click the formula results view toggle
    Then the tile view should be displayed
    And I click the formula results view toggle

  Scenario: I add a repair order on search results
    When I add the repair order '1234' from the header
    Then 'Repair Order: 1234' should be displayed in the repair order header
    When I remove the repair order
    Then 'Add a Repair Order' should be displayed in the repair order header

  Scenario: I view the formula flyout
    When I click on the result with formula number '101958100'
    Then the formula flyout should be displayed
    And I close the flyout

  Scenario: I compare formulas
    When I compare the first two formulas
    Then the compare formula modal should be displayed
    