@complete @formula
Feature: MSO Formula Search
#======== Search ==================================================================
# I search and see formula results
# I check the tile view
# I add a repair order on search results
# I view the formula flyout
# I compare formulas
# I filter the formula results
#===================================================================================

  Scenario: I search and see formula results
    Given I visit the mso home page
    And I click the 'Search' icon on the sidebar
    When I search for 'Test'
    And I select Formula Result "Detail View"
    Then the formula results should be displayed
      | Product Quality                      | Color Name         | OEM    | Variant   | Coarseness |
      | Ultra 9K® Waterborne Refinish System | BARCELONA RED MET. | Toyota | VARIANT 1 | 1          |

  Scenario: I check the tile view
    When I select Formula Result "Tile View"
    Then the tile view should be displayed
    And I select Formula Result "Detail View"

  Scenario: I add a repair order on search results
    When I add the repair order '1' from the header
    Then I should see "1" in the repair order header
    When I remove the repair order
    Then I should see "Add a Repair Order" in the repair order header

  Scenario: I view the formula flyout
    When I select formula number '101958100' from the result
    Then the formula flyout should be displayed
    Then I should see "Color Name: BARCELONA RED MET." on Formula flyout
    And I close the flyout

#Compare is unavailable during site workflow redesign
  #Scenario: I compare formulas
    #When I compare the formulas "BARCELONA RED MET." "BARCELONA RED MET.-1"
    #Then the compare formula modal should be displayed
    #And I close the compare formula modal

  Scenario: I filter the formula results
    When I select filter "Make" with value "Toyota"
    And I select filter "Model" with value "Camry"
    And I select filter "Years" with value "2023"
    Then the formula results should be displayed
      | Product Quality                      | Color Name        | OEM    | Variant   | Coarseness |
      | Ultra 9K® Waterborne Refinish System | BEIGE MICA MET.-2 | Toyota | VARIANT 1 | 1          |