@mobile @a11y @local
Feature: Dashboard Panels mobile responsiveness
#======== Batch ==================================================================
# Dashboard Panels to see different menu items on various devices
#==================================================================================

  Scenario: [T11268] I visit the Dashboard page
    Given I visit the paintiq home page

  Scenario: [T11269] Standard mobile device shows 4 menu items
    Given I am using a "standard mobile" device
    Then I should see 4 menu items

  Scenario: [T11270] Super wide mobile device shows 5 menu items
    Given I am using a "super wide mobile" device
    Then I should see 5 menu items

  Scenario: [T11271] Small tablet shows more than 4 sidebar items until 600px
    Given I am using a "small tablet" device
    Then I should see more than 4 sidebar items

  Scenario: [T11272] Tablet switches to left-side menu above 600px
    Given I am using a "tablet above 600px" device
    When I view the menu
    Then I should see the left-side menu

  Scenario: [T11273] Menu shows only 4 on iPhone 12
    Given I am using a "standard mobile" device
    And I am viewing the bottom menu
    Then I verify "Dashboard" button exist for formula "true"
    Then I verify "Search" button exist for formula "true"
    Then I verify "Favorites" button exist for formula "true"
    Then I verify "More" button exist for formula "true"
    Then I verify "Mix History" button exist for formula "false"
    Then I verify "Preferences" button exist for formula "false"

  Scenario: [T11274] Menu expands after clicking more on iPhone 12
    Given I am using a "standard mobile" device
    And I am viewing the bottom menu
    And I verify "More" button exist for formula "true"
    When I click more button on bottom menu
    Then I verify "Mix History" button exist for formula "true"
    Then I verify "Preferences" button exist for formula "true"
    Then I verify "Panels" button exist for formula "true"
    Then I verify "Reports" button exist for formula "true"
