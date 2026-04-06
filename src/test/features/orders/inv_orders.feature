@invOrders @desktop @a11y @local
Feature: Ordering Functionality

  Background:
    Given I visit the inventory home page
    And I select "Clooney Collision Repair" as my organization
    And I select "Orders" main menu from the left navigation menu

  Scenario: [T4742] Save an order as a draft
    And I will click on Create Order button in orders page
    And add "U9101LH" product to the order
    When I submit the order with "Save Draft" option
    Then I should see the order in the orders list with status as "Draft"

  Scenario: [T4738] Unsaved changes dialog shown when navigating away from create order
    And I will click on Create Order button in orders page
    And add "1-1051" product to the order
    When I select "Shop Catalog" main menu from the left navigation menu
    Then I will see "Unsaved changes" popup

  Scenario: [T4804] Click cancel on unsaved changes for order creation
    And I will click on Create Order button in orders page
    And add "U9101LH" product to the order
    When I select "Shop Catalog" main menu from the left navigation menu
    Then I will see "Unsaved changes" popup
    When I click on "Cancel" option from the pop up
    Then I should land on "Create Order" order page

  Scenario: [T4741] Save order as draft from unsaved changes dialog
    And I will click on Create Order button in orders page
    And add "1-1051" product to the order
    When I select "Shop Catalog" main menu from the left navigation menu
    Then I will see "Unsaved changes" popup
    When I click on "Save Draft" option from the pop up
    Then I should see the order in the orders list with status as "Draft"

  Scenario: [T5108] Inactive products in saved draft shows notification text
    When I click on "PO#27" from the orders list
    Then I see "inactive" product in the order details with notification text

  Scenario: [T5117] Submitting the order with removed/inactive products throws notification message
    And I click on "PO#17" from the orders list
    And I see "inactive" product in the order details with notification text
    When I submit the order with "Submit Order" option
    Then I will see "Important Notice" popup
