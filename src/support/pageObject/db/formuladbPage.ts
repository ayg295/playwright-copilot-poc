import { executeQuery } from "../../commands/dbHelper";

export default class Formuladb {

    async validateFormulaId(formula_id) {
        const query = "SELECT * FROM FORMULA WHERE FORMULA_ID = :formulaId";
        const params = { formula_id };
        const result = await executeQuery(query, params);
        //console.log(chalk.green('Query Result:', result);
        return result;
    }
}