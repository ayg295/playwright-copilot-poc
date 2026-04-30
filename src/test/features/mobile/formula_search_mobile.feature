@mobile @a11y 
Feature: Formula Search Mobile
#======== Search ==================================================================
# I search and see formula results
# I check the tile view
# I add a repair order on search results
# I view the variant picker mobile
# I view the variant picker key mobile
# I view the formula flyout
# I compare formulas
# I filter the formula results
#===================================================================================

  Background:
    Given I am on the PaintIQ home page
    And I select the "Search" from the left navigation menu
    When I search for '3R3'

  Scenario: [T11277] I search and see formula results
    Then the tile view should be displayed

  Scenario: [T11278] I add a repair order on search results
    When I add the repair order '1' from the header
    Then I should see "1" in the mobile repair order header
    When I remove the repair order
    Then I should see "Add a RO #" in the mobile repair order header

  Scenario: [T11380] I view the variant picker mobile
    And I select view details by color name "BARCELONA RED MET." from result
    Then the variant picker should be displayed

  Scenario: [T11381] I view the variant picker key mobile
    And I select view details by color name "BARCELONA RED MET." from result
    And I click the variant picker key link
    Then I should see a "Variant Icon Key" heading

  Scenario: [T11279] I view the formula drawer
    When I select view details by color name "BARCELONA RED MET." from result
    When I select the "FIELD C" variant tile
    Then the formula drawer should be displayed
    And I should see "Color Name: BARCELONA RED MET.-F" on formula drawer

   Scenario: [T11445] I compare formulas
    Given I select view details by color name "BARCELONA RED MET." from result
    When I compare the formulas "FIELD C" and "STANDARD"
    Then the compare formula modal should be displayed

  Scenario: [T11280] I filter the formula results
    When I select filter "Make" with value "Toyota"
    And I select filter "Model" with value "Camry"
    And I select filter "Years" with value "2023"
    Then there should be 1 formula tiles present in the results
