@invInvoices1 @desktop @a11y @user:DISTRIBUTOR
Feature: Invoices page Functionalities

  Rule: Murphy's Autobody scenarios as Non-BMS Shop
  Background:
    Given I am on the inventory home page
    And I select "Murphy's Autobody" as my organization
    And I click on "Billing & Repairs" main menu and select "Invoices" sub menu from the left navigation menu

  # Scenario: [T13050] Bulk actions bar in the Edit Invoice page with less options
  #   And I click on "RO#r123" invoice from the list
  #   When I select an invoice with usage location available
  #   Then I see below bulk options
  #     | Selected dropdown |
  #     | Remove            |
  #     | More              |
  #   When I click on More Actions button
  #   Then I see below more options
  #     | Adjust Price |

  # Scenario: [T13051] Bulk actions bar in the Edit Invoice page with more options
  #   And I click on "RO#r123" invoice from the list
  #   When I select an invoice without usage location available
  #   Then I see below bulk options
  #     | Selected dropdown  |
  #     | Add Usage Location |
  #     | More               |
  #   When I click on More Actions button
  #   Then I see below more options
  #     | Remove       |
  #     | Adjust Price |

  # @deleteInvoice
  # Scenario: [T11512] Show Close button for Non-BMS shop invoices
  #   When I click the 'Invoice' button
  #   And  I type invoice repair order number '8888'
  #   And  I click the 'Next' button
  #   Then I should not see a 'button' named 'Submit to BMS'
  #   And  I should see a 'button' named 'Close'

  # @deleteInvoice
  # Scenario: [T11515] For invoices ( both BMS and Non-BMS Shop), "Save & Close" button label is changed to "Save & Exit"
  #   When I click the 'Invoice' button
  #   And  I type invoice repair order number '74648'
  #   And  I click the 'Next' button
  #   Then I should see a 'button' named 'Save & Exit'
  #   When I type product mfg 'U9110LF' in product search box
  #   And  I click the 'Save & Exit' button
  #   Then I should be on 'Invoices' list page
  #   When I click on 'RO#74648' invoice from the list
  #   Then I should see a 'button' named 'Save & Exit'

  # Scenario: [T11520] Status filter for Non-BMS shop invoices
  #   When I click the 'Sort & Filter' button
  #   Then I should see below status options
  #        |   Draft   |
  #        |   Closed  |

  Scenario: [T11516] Show confirmation message when user closes the invoice
    When I click the 'Invoice' button
    And  I type invoice repair order number '77777'
    And  I click the 'Next' button
    And  I type product mfg '1-1000' in product search box
    And  I click the 'Close' button
    Then I should see "Close Invoice?" modal with following buttons
         | Buttons   |
         | Cancel    |
         | Close     |
    And  I should see a warning stating "Are you done making changes to the invoice? You may reopen it later if additional changes are required."
    When I click the 'Cancel' button
    Then I should 
    When I click the 'Close' button

  # Rule: Ace shop scenarios as BMS Shop
  # Background:
  #   Given I am on the inventory home page
  #   And I select "ace shop" as my organization
  #   And I click on "Billing & Repairs" main menu and select "Invoices" sub menu from the left navigation menu

  # Scenario: [T11514] For invoices ( both BMS and Non-BMS Shop), "Save & Close" button label is changed to "Save & Exit"
  #   When I click the 'Invoice' button
  #   And  I type invoice repair order number '77777'
  #   And  I click the 'Next' button
  #   Then I should see a 'button' named 'Submit to BMS'
  #   And  I should not see a 'button' named 'Close'

  # Scenario: [T11519] Status filter for BMS shop invoices
  #   When I click the 'Sort & Filter' button
  #   Then I should see below status options
  #        |   Draft      |
  #        |   Submitted  |


 
    