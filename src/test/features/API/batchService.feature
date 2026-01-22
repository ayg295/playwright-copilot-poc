# @api @batch_service
# Feature: PaintIQ BatchService CRUD operation
# #======== PaintIQ BatchService ==================================================================
# # GET BatchService
# #===================================================================================

# # Process API: gcp-T3257
#   Scenario: Create Batch
#     Given I set the "GCP_BATCH_PROCESS" endpoint to "create"
#     When I send a "post" request for "input/gcpBatchService" and "gcpCreateBatch" with random value for keys "orderNumber,customerInformation" with headers "gcpCreateBatch_headers"
#     Then I should receive a 200 status code
#     Then the response should be empty "false"
#     And I verify the response should have "id" keys and value should not be empty

# # gcp-T3277
#   Scenario: Get Batch Details
#     Given I set the "GCP_BATCH_PROCESS" endpoint to "details"
#     When I send a "post" request for "input/gcpBatchService" and "gcpGetBatchDetails" headers "gcpCreateBatch_headers" and update "batchId" in payload with "id" from the created batch
#     Then I should receive a 200 status code
#     Then the response should be empty "false"

# # gcp-T3273
#   Scenario: Initiate Batch
#     Given I set the "GCP_BATCH_PROCESS" endpoint to "initiate-batch"
#     When I send a "post" request for "input/gcpBatchService" and "gcpGetBatchDetails" headers "gcpCreateBatch_headers" and update "formulaNumber" in payload with "formulaNumber" from the created batch
#     Then I should receive a 200 status code
#     Then the response should be empty "false"
