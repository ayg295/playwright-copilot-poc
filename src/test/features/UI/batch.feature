
Feature:MSO Create Batch Mix
#======== Batch ==================================================================
# Batch Management
#==================================================================================
Scenario: Sign in to MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page

Scenario: Create Batch from batch page
    Then I visit the create batch page
    When I click on "record as mixed" button
    Then I verify the success message as "Completed Mix"


Scenario: Create Batch through formula compare
    Then I am on 'Painter Hub' page
    When I visit the formula search page
    And I search for 'Red'
    Then the formula results should be displayed
    When I compare the first two formulas
    Then the compare formula modal should be displayed
    And I force wait for 5000 ms
    # Then I should be seeing "Mix Page" Heading for "Create Batch" page
    # When I click on "record as mixed" button
    # Then I see batch success message with Batch ID created

Scenario: Create Batch through formula search
    Then I am on 'Painter Hub' page
    When I visit the formula search page
    And I search for 'Red'
    Then the formula results should be displayed
    And I select Mix Batch for "101958100" formula
    Then I should see 'Mix Batch' text on create batch page
    And I force wait for 5000 ms
    When I click on "record as mixed" button
    And I force wait for 5000 ms
    Then I verify the success message as "Completed Mix"


    