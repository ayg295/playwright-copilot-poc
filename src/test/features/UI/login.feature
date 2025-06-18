@e2e
Feature:Login into MSO
#======== Search ==================================================================
# Login into MSO
#===================================================================================

  Scenario: I login into MSO
    Given I login with "CodyUser" into mso
    Then I am on 'Painter Hub' page