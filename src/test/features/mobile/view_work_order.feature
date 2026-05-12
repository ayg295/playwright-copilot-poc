@mobile @order @a11y
Feature: View Work Order - Mobile

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11287] Jobs details should display in every card layout
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    Then I should see RO number with order detail headers in mobile