@invInvoices @desktop @a11y @user:DISTRIBUTOR
Feature: Invoices page Functionalities

  Background:
    Given I am on the inventory home page
    And I select "Murphy's Autobody" as my organization
    And I click on "Billing & Repairs" main menu and select "Invoices" sub menu from the left navigation menu

  Scenario: [T13050] Bulk actions bar in the Edit Invoice page with less options
    And I click on "RO#r123" invoice from the list
    When I select an invoice with usage location available
    Then I see below bulk options
      | Selected dropdown |
      | Remove            |
      | More              |
    When I click on More Actions button
    Then I see below more options
      | Adjust Price |

  Scenario: [T13051] Bulk actions bar in the Edit Invoice page with more options
    And I click on "RO#r123" invoice from the list
    When I select an invoice without usage location available
    Then I see below bulk options
      | Selected dropdown  |
      | Add Usage Location |
      | More               |
    When I click on More Actions button
    Then I see below more options
      | Remove       |
      | Adjust Price |
