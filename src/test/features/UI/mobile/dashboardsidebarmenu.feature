@mobile
Feature: Dashboard Panels mobile responsiveness
#======== Batch ==================================================================
# Dashboard Panels to see different menu items on various devices
#==================================================================================

  Scenario: I visit the Dashboard page
    Given I visit the mso home page

  Scenario: Standard mobile device shows 4 menu items
    Given I am using a "standard mobile" device
    Then I should see 4 menu items

  Scenario: Super wide mobile device shows 5 menu items
    Given I am using a "super wide mobile" device
    Then I should see 5 menu items

  Scenario: Small tablet shows more than 4 sidebar items until 600px
    Given I am using a "small tablet" device
    Then I should see more than 4 sidebar items

  Scenario: Tablet switches to left-side menu above 600px
    Given I am using a "tablet above 600px" device
    When I view the menu
    Then I should see the left-side menu

  Scenario: Menu shows only 4 on iPhone 12
    Given I am using a "standard mobile" device
    And I am viewing the bottom menu
    Then I verify "Dashboard" button exist for formula "true"
    Then I verify "Search" button exist for formula "true"
    Then I verify "Favorites" button exist for formula "true"
    Then I verify "More" button exist for formula "true"
    Then I verify "Mix History" button exist for formula "false"
    Then I verify "Preferences" button exist for formula "false"

  Scenario: Menu expands after clicking more on iPhone 12
    Given I am using a "standard mobile" device
    And I am viewing the bottom menu
    And I verify "More" button exist for formula "true"
    When I click more button on bottom menu
    Then I verify "Mix History" button exist for formula "true"
    Then I verify "Preferences" button exist for formula "true"
    Then I verify "Panels" button exist for formula "true"
    Then I verify "Reports" button exist for formula "true"
