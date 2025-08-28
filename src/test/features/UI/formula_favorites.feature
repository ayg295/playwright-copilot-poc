@complete @formula @mobile
Feature: MSO Formula Favorites
#======== Favorites ==================================================================
# Formula Favorites
#=====================================================================================

  Scenario: I visit the Favorites page
    Given I visit the mso home page
    When I click the "Favorites" icon on the sidebar
    Then I should be on the Favorites page
