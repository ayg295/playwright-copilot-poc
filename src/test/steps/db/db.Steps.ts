import { Given } from "@cucumber/cucumber";
import { dbFindIndex } from "../../../support/commands/dbHelper";
import { formuladb, paneldb } from "../../../support/commands/getPages";


Given('I validate panel ID {string} exists in the database', async function (string) {
    const panelId = parseInt(string)
    const panelData = await paneldb.validatePanelId(panelId)
    await dbFindIndex(panelData, 'PANEL_ID', panelId)
});

Given('I validate formula ID {string} exists in the database', async function (string) {
    const formulaId = parseInt(string)
    const formulaData = await formuladb.validateFormulaId(formulaId)
    await dbFindIndex(formulaData, 'FORMULA_ID', formulaId)
  });

