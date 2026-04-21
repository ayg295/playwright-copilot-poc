@invShopCatalog @desktop @a11y @user:DISTRIBUTOR
Feature: Shop Catalog page Functionalities

  Background:
    Given I am on the inventory home page
    And I select "Murphy's Autobody" as my organization
    And I select the "Shop Catalog" from the left navigation menu

  Scenario: [T12893] Bulk selection action bar components
    When I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    And I will see 2 separators in the actions bar

  Scenario: [T12897] Bulk actions bar in the shop catalog page
    When I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    When I move to "Inactive" products page
    And I select a product
    Then I see below bulk options
      | Selected dropdown |
      | Activate          |

  Scenario: [T13197] Bulk actions bar options when filter is applied
    And I click on filter icon
    When I select "Category" option from the filter dropdown
    And I select "Liquid" option from the filter dropdown
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    When I click on the Selected dropdown
    Then I will see the below dropdown options
      | Deselect All        |
      | Select All          |
      | Select All Filtered |

  Scenario: [T12896] Bulk actions bar position and behaviour
    And I select a product
    When I scroll to the bottom of the page
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |
    When I scroll to the bottom of the page
    Then I see below bulk options
      | Selected dropdown |
      | Deactivate        |
      | More              |






