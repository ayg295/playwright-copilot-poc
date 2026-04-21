@invOrgCatalog @desktop @a11y @user:ACEITADMIN
Feature: Org Catalog page Functionalities

  Background:
    Given I am on the inventory home page
    And I select "Ace Distributors" as my organization
    And I click on "Org Catalog" main menu and select "All Products" sub menu from the left navigation menu
   
  Scenario: [T12899] Bulk actions bar in the All Products catalog page
    When I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    When I click on More Actions button
    Then I see below more options
      | Create Repair Kit |
      | Add to Repair Kit |
      | Add Stock Area    |
      | Add to Order      |
      | Print Labels      |
    And I move to "Inactive" products page
    When I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Activate         |
