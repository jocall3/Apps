import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { TRANSACTION_LINE_ITEM_TRANSACTABLE_TYPE_OPTIONS } from "../../app/constants";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { DateRangeFormValues } from "../ui-components";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type TransactionLineItemQueryFilter = {
  internalAccountIds: Array<string>;
  transactableId?: string;
  transactableType?: string;
  expectedPaymentId?: string;
  virtualAccountName?: string;
  virtualAccountNumber?: string;
  transactionId?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  createdAt?: DateRangeFormValues;
  counterpartyId?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internalAccountIds",
    label: "Account",
    component: MultiAccountSearch,
    id: "user_pilot_tour_reporting_originating_accounts",
    showAllAccountsByDefault: true,
    allAccountsSelectionBehavior:
      AllAccountsSelectionBehaviorEnum.selectAccounts,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "counterpartyId",
    component: CounterpartySearch,
  },
  {
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    key: "createdAt",
    field: "createdAt",
    label: "Created Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    key: "amount[gte]",
    field: "amount",
    component: AmountSearch,
    operator: "gte",
    label: "Minimum Amount",
  },
  {
    key: "amount[lte]",
    field: "amount",
    component: AmountSearch,
    operator: "lte",
    label: "Maximum Amount",
  },
  {
    field: "transactableId",
    component: TextSearch,
    label: "Transactable Id",
  },
  {
    field: "transactableType",
    component: ChoiceSearch,
    label: "Transactable Type",
    options: TRANSACTION_LINE_ITEM_TRANSACTABLE_TYPE_OPTIONS,
  },
  {
    field: "expectedPaymentId",
    component: TextSearch,
    label: "Expected Payment Id",
  },
  {
    field: "virtualAccountName",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    field: "virtualAccountNumber",
    component: TextSearch,
    label: "Virtual Account Number",
  },
  {
    field: "transactionId",
    component: TextSearch,
    label: "Transaction Id",
  },
];

export function getTransactionLineItemReportSearchComponents(
  disabled?: boolean,
) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapTransactionLineItemReportViewQueryToVariables(
  query: TransactionLineItemQueryFilter,
) {
  return {
    internalAccountIds: query.internalAccountIds,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    createdAt: dateSearchMapper(query.createdAt),
    counterpartyId: query.counterpartyId,
    expectedPaymentId: query.expectedPaymentId,
    virtualAccountName: query.virtualAccountName,
    virtualAccountNumber: query.virtualAccountNumber,
    transactionId: query.transactionId,
    transactableId: query.transactableId,
    transactableType: query.transactableType,
  };
}
