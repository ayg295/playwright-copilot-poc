@complete @formula
Feature: MSO Formula Favorites
#======== Favorites ==================================================================
# Formula Favorites
#=====================================================================================

  Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

  Scenario: I visit the Favorites page
    When I click the "Favorites" icon on the sidebar
    Then I should be on the Favorites page
