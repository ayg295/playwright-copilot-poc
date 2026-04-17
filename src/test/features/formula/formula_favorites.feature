@desktop @formula @a11y 
Feature: Formula Favorites
#======== Favorites ==================================================================
# Add to favorites
# Navigate to favorites
# View My Favorites tab
# Filter by name
# Filter by category
#=====================================================================================

  Scenario: [T11232] Add to favorites
    Given I visit the paintiq home page
    And I select the "Search" from the left navigation menu
    And I search for '101958100'
    And I select formula number '101958100' from the result
    When I click Add to Favorites
    And I add the favorite with the following details
      | Favorite Name | Category | Mix Ratio   |
      | Auto Test     | Primer   | 16 : 16 : 2 |
    Then the favorite should be successfully added

  Scenario: [T11233] I navigate to favorites
    When I click the See All Favorites button
    Then I should be on the "Favorites" page

  Scenario: [T11234] I view the My Favorites tab
    When I click the "My Favorites" tab
    # Then the favorites table should be displayed

  Scenario: [T11235] I filter the results by name
    When I enter "Auto Test" into the favorite name filter
    Then the formula favorite should be present in the results
      | Favorite Name | Quality                                    | Formula #  | Date Created |
      | Auto Test     | U9K - Ultra 9K® Waterborne Refinish System | 101958100  |              |
  
  # When name filter is active and a different category is chosen, should have no results.
  # Then switch filter back, and the results should return.
  Scenario: [T11236] I filter the results by category
    When I filter the favorites by the "Topcoat" category
    Then the favorite filter results should be empty
    And I filter the favorites by the "Primer" category
    Then the formula favorite should be present in the results
      | Favorite Name | Quality                                    | Formula #  | Date Created |
      | Auto Test     | U9K - Ultra 9K® Waterborne Refinish System | 101958100  |              |
