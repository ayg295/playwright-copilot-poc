import { executeQuery } from "../../commands/dbHelper";

export default class Paneldb {
    async validatePanelId(panelId) {
        const query = "SELECT * FROM PANEL WHERE PANEL_ID = :panelId";
        const params = { panelId };
        const result = executeQuery(query, params);
        //console.log(chalk.green('Query Result:', result);
        return result;
    }
}