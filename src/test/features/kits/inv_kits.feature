@invKits @desktop @a11y @user:DISTRIBUTOR
Feature: Repair Kits page Functionalities

  Background:
    Given I am on the inventory home page
    And I select "Murphy's Autobody" as my organization
    And I click on "Billing & Repairs" main menu and select "Repair Kits" sub menu from the left navigation menu

  Scenario: [T12900] Bulk actions bar in the Repair Kits page
    When I select a repair kit
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    When I click on More Actions button
    Then I see below more options
      | Delete Selected |
      | Add to Order    |
