@user:Distributor
Feature: Admin Feature

  Background: Admin landing page loads
    Given I am on the Admin page
    Then I should see a "PaintIQ Admin" heading

  Scenario: Validate Qualities table row
    When I select the "Qualities" from the left navigation menu
    And I change the rows per page to "10"
    Then I should be seeing following qualities in the table
      | Quality Code | Quality Name | Last Updated | Status |
      |        500DB | DeBeer 500   | -            | Active |
    When I click the "Go to next page" button
    Then it should go to the next page and pagination should work with 10 rows per page

  Scenario: Validate Qualities filter by status
    When I select the "Qualities" from the left navigation menu
    Then by default qualities filter should show "Show All" and display both active and inactive qualities
    When I select "Show Active" on qualities filter
    Then I should see only "active" qualities with status column "Active"
    When I select "Show Inactive" on qualities filter
    Then I should see only "inactive" qualities with status column "Inactive"
