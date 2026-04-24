@api @serviceapi
Feature: Batch Process API

  Background:
    Given I set the "BATCH_PROCESS" endpoint to "batches"

  Scenario: Create Batch with Org 1
    Given I set the request payload "createBatch" from the json file "input/batch"
    When I send a "POST" request with Header
      | X-Initiated-By-User | {"name":"Jane Doe","uid":"5d16dba7-ca51-4f62-b565-f029ad3ca057","email":"jane.doe@example.com"} |
    Then I should receive a 201 status code
    Then the response should be empty "false"
