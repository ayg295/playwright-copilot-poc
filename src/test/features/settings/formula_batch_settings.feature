@desktop @settings @a11y
Feature: User Settings
#======== Settings =================================================================
# I switch to the formula and batch tab
# I fill out the UOM settings
# User can view application booths in formula and batch tab under settings
# User can see add application booth dialog when clicking add booth button
# User can add a new application booth
#===================================================================================

  Background:
    Given I am on the PaintIQ home page
    When I select the "Preferences" from the left navigation menu
    And I click on the formula and batch tab

  Scenario: [T11335] I switch to the formula and batch tab
    Then I should see a "Settings" heading
    Then I should be viewing the formula and batch settings

  Scenario: [T11336] I fill out the UOM settings
    When I select "g" for "Primary UOM" on settings page
    And I select "g" for "Secondary UOM" on settings page
    And I select "g" for "Batch / Total UOM" on settings page

  Scenario: [T11337] User can view application booths
    Then I should see application booths section

  Scenario: [T11338] User can see add application booth dialog when clicking add booth button
    When I click on add booth button in application booths section
    Then I see add application booths text in dialog with cancel, add buttons and booth name input field

  @ignore
  Scenario: [T11339] User can add and delete a new application booth
    When I click on add booth button in application booths section
    And I enter booth name as "XYZ"
    And I click on add button in add application booths dialog
    Then I see "XYZ" added in application booths list
    When I delete "XYZ" from application booths list
    Then I should not see "XYZ" in application booths list
    #This booth has batch data and cannot be removed. Need to see how to make sure we can clean up test data and enable this test

  Scenario: [T11259] User set one application booths as active
    Then I should see application booths section
    And I make all application booths inactive
    And I make 1 application booths active

  Scenario: [T11261] User sets more than one application booths as active
    Then I should see application booths section
    And I make all application booths inactive
    And I make 2 application booths active

  Scenario: [T11447] Disable Auto Close Batch
    And I should see a "Auto-Close Batch" heading
    When I "disable" auto close batch
    Then I should see auto close batch is "disabled"

  Scenario: [T11448] Enable Auto Close Batch
    And I should see a "Auto-Close Batch" heading
    When I "enable" auto close batch
    Then I should see auto close batch is "enabled"

  Scenario: [T11458] Disable Minimum Ingredient Quantity
    And I should see a "Minimum Ingredient Quantity" heading
    When I "disable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "disabled"

  Scenario: [T11459] Enable Minimum Ingredient Quantity
    And I should see a "Minimum Ingredient Quantity" heading
    When I "enable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "enabled"

  Scenario: [T11539] Change Minimum Ingredient Quantity when enabled
    And I should see a "Minimum Ingredient Quantity" heading
    When I "enable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "enabled"
    And I change and verify the minimum ingredient quantity amount to be for "10"

  Scenario: [T11540] Amount field is disabled when Minimum Ingredient Quantity option is disabled
    And I should see a "Minimum Ingredient Quantity" heading
    When I "disable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "disabled"
    Then minimum ingredient quantity field is disabled

  Scenario: [T13117] Verify List of Primary UOM
    Then I should be seeing following "Primary UOM" on settings
      | Header  |
      | g       |
      | gal     |
      | kg      |
      | lb      |
      | l       |
      | ml      |
      | oz      |
      | g/ml    |
      | glb/gal |
      | oz/128  |
      | oz/96   |
      | v/v     |
      | w/w     |
      | pt      |
      | qt      |
      |    5gal |
      | oz/384  |

  Scenario: [T13118] Verify List of Secondary UOM
    Then I should be seeing following "Secondary UOM" on settings
      | Header  |
      | g       |
      | gal     |
      | kg      |
      | lb      |
      | l       |
      | ml      |
      | oz      |
      | g/ml    |
      | glb/gal |
      | oz/128  |
      | oz/96   |
      | v/v     |
      | w/w     |
      | pt      |
      | qt      |
      |    5gal |
      | oz/384  |

  Scenario: [T13119] Verify List of Batch Total UOM
    Then I should be seeing following "Batch / Total UOM" on settings
      | Header  |
      | g       |
      | gal     |
      | kg      |
      | lb      |
      | l       |
      | ml      |
      | oz      |
      | g/ml    |
      | glb/gal |
      | oz/128  |
      | oz/96   |
      | v/v     |
      | w/w     |
      | pt      |
      | qt      |
      |    5gal |
      | oz/384  |
