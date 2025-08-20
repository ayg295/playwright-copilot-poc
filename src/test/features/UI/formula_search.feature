@complete @formula
Feature: MSO Formula Search
#======== Search ==================================================================
# I search and see formula results
# I check the tile view
# I add a repair order on search results
# I view the formula flyout
# I compare formulas
#===================================================================================

  Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

  Scenario: I search and see formula results
    When I visit the formula search page
    And I search for 'Test'
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |

  Scenario: I check the tile view
    When I select Formula Result "Tile View"
    Then the tile view should be displayed
    And I select Formula Result "Detail View"

  Scenario: I add a repair order on search results
    When I add the repair order '123' from the header
    Then I should see "Repair Order: 123" in the repair order header
    When I remove the repair order
    Then I should see "Add a Repair Order" in the repair order header

  Scenario: I view the formula flyout
    When I select formula number '101958100' from the result
    Then the formula flyout should be displayed
    Then I should see "Color Name: BARCELONA RED MET." on Formula flyout
    And I close the flyout

  Scenario: I compare formulas
    And I select two formulas to compare "101958100" "101936742"
    When I select compare formula
    Then the compare formula modal should be displayed
    And I close the compare formula modal