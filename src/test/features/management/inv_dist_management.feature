@invDistMgmt @desktop @a11y
Feature: Organization Management page

  Background:
    Given I am on the inventory home page
    And I select "Ace Distributors" as my organization
    And I select the "Org Mgmt" from the left navigation menu

  Scenario: [T4735] Duplicate shop detected popup screen
    And I click the "Add a Shop" button
    And I fill all mandatory fields and enter "existing" name in the shop name field
    When I click the "Add" button
    Then a "Shop Not Invited" alert should be displayed

  Scenario: [T4990] Web_Approved filter for shops should remove pending shops from view
    And I click the "GROUPS/SHOPS" tab
    When I click on filter icon
    And I filter by "Status" with "Approved"
    Then I get only shops which are Approved and not pending

  Scenario: [T4991] Invalid and Valid phone numbers should throw appropriate error messages
    And I click the "Add a Shop" button
    When I type "2045949545" into the "Phone Number" textField
    Then I should see a error stating "Please enter a valid phone number"
    When I type "2054594954" into the "Phone Number" textField

    Then I should not see a error stating "Please enter a valid phone number"

  Scenario: [T5045] Shop creation auto populates Order and Support Information
    When I click the "Add a Shop" button
    Then I see shop having Order and Support information pre populated
    
  Scenario: [T5058] Distributor Group does not have inherited user toggle
    When I click the "USERS" tab
    Then I see that there is no Inherited users toggle for distributor

  Scenario: [T5046] "Add user" window header has respective group
    When I click the "Add User" button
    Then I should see a heading level 6 reading "Add User to <respective_org>"


