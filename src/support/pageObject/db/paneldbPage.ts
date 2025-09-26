import { executeQuery } from "../../commands/dbHelper";

export default class Paneldb {
    async validatePanelId(panel_id) {
        const query = "SELECT * FROM PANEL WHERE PANEL_ID = :panelId";
        const params = { panel_id };
        const result = executeQuery(query, params);
        //console.log(chalk.green('Query Result:', result);
        return result;
    }
}