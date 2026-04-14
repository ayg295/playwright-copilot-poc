@desktop @formula
Feature: Panel Library
#======== Search ==================================================================
# I open the panel library
# I attach a panel
# I swap a panel
# I remove the panel
#===================================================================================

  Background:
    Given I visit the paintiq home page
    And I select the "Search" from the left navigation menu
    And I click the Spectro Reading button

  Scenario: [T13205] I open the panel library
    Then I should see a "Spectro Readings" heading
    And the panel library table should be displayed

  Scenario: [T13206] I attach a panel
    When I select panel "Neutral Gray" from the panel library
    Then the panel should be attached to the search

  Scenario: [T13207] I swap a panel
    When I select panel "Neutral Gray" from the panel library
    And I click the Edit Reading button
    And I select panel "Ocean Blue" from the panel library
    Then the panel should be attached to the search

  Scenario: [T13208] I remove the panel
    When I select panel "Neutral Gray" from the panel library
    And I click the Remove Reading button
    Then there should be no panel attached to the search