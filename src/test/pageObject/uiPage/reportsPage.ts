import { Page, expect } from "@playwright/test";
import AssertHelper from "../../../support/commands/assertHelper"; 
import ActionHelper from "../../../support/commands/actionHelper"; 

export default class ReportsPage {

  constructor(private page: Page, private actionHelper: ActionHelper) { }


    
    readonly vocGenerateReportsButton = this.page.getByRole('button', {name:/Generate Report/i}).first()
    readonly hapsGenerateReportsButton = this.page.getByRole('button', {name:/Generate Report/i}).nth(1)
    readonly vocReportHeading = this.page.getByRole('heading', { name: /Batch VOC Less Exempt Report/i })
    readonly hapsReportHeading = this.page.getByRole('heading', { name: /Batch HAPs Report/i })
    readonly vocFromMonthDateField = this.page.getByRole('spinbutton', {name:/month/i}).nth(0)
    readonly vocToMonthDateField = this.page.getByRole('spinbutton', {name:/month/i}).nth(1)
    readonly hapsFromMonthDateField = this.page.getByRole('spinbutton', {name:/month/i}).nth(2)
    readonly hapsToMonthDateField = this.page.getByRole('spinbutton', {name:/month/i}).nth(3)
    readonly vocFromDaysDateField = this.page.getByRole('spinbutton', {name:/day/i}).nth(0)
    readonly vocToDaysDateField = this.page.getByRole('spinbutton', {name:/day/i}).nth(1)
    readonly hapsFromDaysDateField = this.page.getByRole('spinbutton', {name:/day/i}).nth(2)
    readonly hapsToDaysDateField = this.page.getByRole('spinbutton', {name:/day/i}).nth(3)
    readonly vocFromYearDateField = this.page.getByRole('spinbutton', {name:/year/i}).nth(0)
    readonly vocToYearDateField = this.page.getByRole('spinbutton', {name:/year/i}).nth(1)
    readonly hapsFromYearDateField = this.page.getByRole('spinbutton', {name:/year/i}).nth(2)
    readonly hapsToYearDateField = this.page.getByRole('spinbutton', {name:/year/i}).nth(3)
    readonly futureDateErrorMessage = this.page.getByText('Reports cannot be generated for future dates', { exact: true })
    readonly fromDateAfterToDateErrorMessage = this.page.getByText('From date must be on or before to date', { exact: true })
    readonly dateRangeOverOneYearMessage = this.page.getByText('Please select a date range within one year', { exact: true })

  
  }

  

 



