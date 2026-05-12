@invShopMgmt @desktop @a11y 
Feature: Shop Management page

  Background:
    Given I am on the inventory home page
    And I select "ace shop" as my organization
    And I select the "Shop Mgmt" from the left navigation menu

  Scenario: [T5042] Pop up windows should have header and footer pinned
    And I click the "Edit Shop" button
    And I should see a heading level 6 reading "Edit Shop <respective_org>"
    And I should see a "button" named "Cancel"
    When I scroll to the bottom of the drawer
    Then I should see a heading level 6 reading "Edit shop <respective_org>"
    And I should see a "button" named "Cancel"

  Scenario: [T5043] Role for add user popup should not throw error on opening
    When I click the "Add User" button
    Then I should not see a error stating "phone number/email/name error"

  Scenario: [T5047] Add existing user email address throws error
    And I click the "Add User" button
    When I type "jerome.jeff@mailinator.com" into the "User Email" textField
    Then I should see a error stating "Please enter a unique email address"

  Scenario: [T5060] "Add a user" window header has respective shop
    When I click the "Add User" button
    Then I should see a heading level 6 reading "Add User to <respective_org>"

 Scenario: [T5039] Edit name/email when disabled, proper messages should be shown
    When I click on Edit icon for "tech rogue" user
    Then the name and email fields will be disabled for editing
  
  Scenario: [T4746] Export users 
    When I click the "exportUsers" button on the "InvAllOrgManagement" page to download a file
    Then I verify a file was downloaded
    And I verify the downloaded CSV contains all displayed user emails
