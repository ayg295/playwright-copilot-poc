@mobile
Feature: Formula Search Mobile
#======== Search ==================================================================
# I search and see formula results
# I check the tile view
# I add a repair order on search results
# I view the formula flyout
# I compare formulas
# I filter the formula results
#===================================================================================

  Background:
    Given I visit the paintiq home page
    And I click the 'Search' icon on the sidebar
    When I search for '3R3'

  Scenario: [T11277] I search and see formula results
    Then the tile view should be displayed

  Scenario: [T11278] I add a repair order on search results
    When I add the repair order '1' from the header
    Then I should see "1" in the mobile repair order header
    When I remove the repair order
    Then I should see "Add a RO #" in the mobile repair order header

  #Formula drawer workflow is changing
  @ignore
  Scenario: [T11279] I view the formula flyout
    When I select formula number '101958100' from the tile results
    Then the formula flyout should be displayed
    Then I should see "Color Name: BARCELONA RED MET." on Formula flyout
    And I close the flyout
 
  #Compare not implemented for mobile yet
  @ignore
  Scenario: I compare formulas
    And I compare the formulas "BARCELONA RED MET." "BARCELONA RED MET.-1"
    Then the compare formula modal should be displayed
    And I close the compare formula modal

  Scenario: [T11280] I filter the formula results
    When I select filter "Make" with value "Toyota"
    And I select filter "Model" with value "Camry"
    And I select filter "Years" with value "2023"
    Then there should be 1 formula tiles present in the results
