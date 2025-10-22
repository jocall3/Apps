import { BALANCE_REPORT_TYPE_OPTIONS } from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import { DateRangeFormValues } from "../ui-components";
import { BalanceReportTypeEnum } from "../../generated/dashboard/graphqlSchema";

export type BalanceReportQueryFilter = {
  asOfDate?: DateRangeFormValues;
  internalAccountIds: [string];
  balanceReportType?: BalanceReportTypeEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internalAccountIds",
    label: "Account",
    component: MultiAccountSearch,
    id: "user_pilot_tour_reporting_originating_accounts",
    showAllAccountsByDefault: true,
    allAccountsSelectionBehavior:
      AllAccountsSelectionBehaviorEnum.allAccountsKey,
    selectAllAccountsByDefault: false,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "asOfDate",
    field: "asOfDate",
    label: "As of Time",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    field: "balanceReportType",
    key: "balanceReportType",
    component: ChoiceSearch,
    options: BALANCE_REPORT_TYPE_OPTIONS,
    label: "Balance Report Type",
  },
];

export function getBalanceReportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
