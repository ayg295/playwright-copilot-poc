@desktop @formula @a11y
Feature: Formula Search
#======== Search ==================================================================
# I cannot search an empty value
# I search and see formula results
# I add a repair order on search results
# I filter the formula results
# I view the variant picker
# I view the variant picker key
# I sort the variants
# I view the formula drawer
# I compare formulas
#===================================================================================

  Background:
    Given I am on the PaintIQ home page
    And I select the "Search" from the left navigation menu
    When I search for '3R3'

  Scenario: [T11340] I cannot search an empty value
    When I select the "Search" from the left navigation menu
    Then the search button should be disabled

  Scenario: [T11237] I search and see formula results
    When I select Formula Result "Detail View"
    Then the formula results should be displayed
      | Product Quality                       | Color Name           | OEM    | Variant   | Coarseness |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.   | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-1 | Toyota | VARIANT 1 |          1 |
      | Ultra, 9K® Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-A | Toyota | VARIANT 1 |          1 |
      | Ultra 9K®  Waterborne Refinish System | BARCELONA RED MET.-F | Toyota | VARIANT 1 |          1 |

  Scenario: [T11239] I add a repair order on search results
    When I add the repair order '1' from the header
    Then I should see "1" in the repair order header
    When I remove the repair order
    Then I should see "Add a Repair Order" in the repair order header

  Scenario: [T11241] I filter the formula results
    When I select filter "Make" with value "Toyota"
    And I select filter "Model" with value "Camry"
    And I select filter "Years" with value "2023"
    When I select Formula Result "Detail View"
    Then the formula results should be displayed
      | Product Quality                      | Color Name        | OEM    | Variant   | Coarseness |
      | Ultra 9K® Waterborne Refinish System | BEIGE MICA MET.-2 | Toyota | VARIANT 1 |          1 |

  Scenario: [T11378] I view the variant picker
    And I select view details by color name "BARCELONA RED MET." from result
    Then the variant picker should be displayed

  Scenario: [T11379] I view the variant picker key
    And I select view details by color name "BARCELONA RED MET." from result
    And I click the variant picker key link
    Then I should see a "Variant Icon Key" heading

  Scenario: [T12892] I sort the variants
    Given I select view details by color name "BARCELONA RED MET." from result
    When I select "Recent" from the sort by filter
    Then the variants should be in the order, "FIELD C", "STANDARD", "VARIANT 1", "FIELD D"
    When I switch to the "Flop" tab
    Then the variants should be in the order, "FIELD C", "STANDARD", "VARIANT 1", "FIELD D"

  Scenario: [T11240] I view the formula drawer
    Given I select view details by color name "BARCELONA RED MET." from result
    When I select the "FIELD C" variant tile
    Then the formula drawer should be displayed
    And I should see "Color Name: BARCELONA RED MET.-F" on formula drawer

  Scenario: [T11445] I compare formulas
    Given I select view details by color name "BARCELONA RED MET." from result
    When I compare the formulas "FIELD C" and "STANDARD"
    Then the compare formula modal should be displayed
