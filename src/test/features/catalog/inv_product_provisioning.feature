@invProductProvision @desktop @a11y @user:ACEITADMIN
Feature: Product Provisioning page Functionalities

  Background:
    Given I am on the inventory home page
    And I select "Ace Distributors" as my organization
    And I click on "Org Catalog" main menu and select "Product Provisioning" sub menu from the left navigation menu
   
  Scenario: [T12898] Bulk actions bar in Product Provisioning - Non Liquid Products page
    And I click the "Non-Liquid Products" tab
    When I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Deprovision       |
    When I move to "Deprovisioned" products page
    And I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Provision         |
