import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import DateSearchJS from "../../app/components/search/DateSearchJS";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import FavoritesButtonSearch from "../../app/components/search/FavoritesButtonSearch";
import {
  DateFilterInput,
  AmountFilterInput,
  ExportDetailsViewQuery,
} from "../../generated/dashboard/graphqlSchema";
import { LEDGER_ACCOUNT } from "../../generated/dashboard/types/resources";

export type LedgerAccountQueryFilter = {
  id?: string;
  name?: string;
  effective_at?: DateFilterInput;
  description?: string;
  metadata?: string;
  currency?: string;
  posted_balance_amount?: AmountFilterInput;
  pending_balance_amount?: AmountFilterInput;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "favorites_only",
    component: FavoritesButtonSearch,
  },
  {
    key: "effective_at[lte]",
    field: "effective_at",
    component: DateSearchJS,
    prefix: "Balances as of",
    operator: "lte",
    dateTimeType: true,
  },
  {
    field: "name",
    component: ButtonTextSearch,
    buttonText: "Search by name",
    placeholder: "Search by name",
  },
  {
    field: "id",
    component: ButtonTextSearch,
    buttonText: "Search by ID",
    placeholder: "Search by ID",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: LEDGER_ACCOUNT,
  },
];

export function getLedgerAccountSearchComponents(
  uniqueLedgerAccountCurrencies = new Map<string, number>(),
  currencyFilter = "",
  disabled?: boolean,
) {
  const defaultComponents = [...DEFAULT_SEARCH_COMPONENTS];
  const additionalComponents = [...ADDITIONAL_SEARCH_COMPONENTS];

  if (uniqueLedgerAccountCurrencies.size > 0) {
    const currencies = [] as { value: string; label: string }[];
    uniqueLedgerAccountCurrencies.forEach((v, k: string) => {
      currencies.push({ value: k, label: k });
    });
    additionalComponents.push({
      field: "currency",
      component: ChoiceSearch,
      label: "Currency",
      options: currencies,
    });

    if (currencyFilter !== "") {
      const exponent = uniqueLedgerAccountCurrencies.get(currencyFilter);
      additionalComponents.push(
        {
          key: "posted_balance_amount[gte]",
          field: "posted_balance_amount",
          component: AmountSearch,
          operator: "gte",
          label: "Minimum Posted",
          allowNegative: true,
          placeholder: "Amount",
          exponent,
        },
        {
          key: "posted_balance_amount[lte]",
          field: "posted_balance_amount",
          component: AmountSearch,
          operator: "lte",
          label: "Maximum Posted",
          allowNegative: true,
          placeholder: "Amount",
          exponent,
        },
        {
          key: "pending_balance_amount[gte]",
          field: "pending_balance_amount",
          component: AmountSearch,
          operator: "gte",
          label: "Minimum Pending",
          allowNegative: true,
          placeholder: "Amount",
          exponent,
        },
        {
          key: "pending_balance_amount[lte]",
          field: "pending_balance_amount",
          component: AmountSearch,
          operator: "lte",
          label: "Maximum Pending",
          allowNegative: true,
          placeholder: "Amount",
          exponent,
        },
      );
    }
  }

  return formatComponents(defaultComponents, additionalComponents, disabled);
}

export function getLedgerAccountExportParams(data: ExportDetailsViewQuery): {
  uniqueLedgerAccountCurrencies: Map<string, number>;
  currencyFilter: string;
} {
  const filters = JSON.parse(data.export?.filters as string) as {
    currency: string;
  };
  const { currency } = filters;

  const uniqueLedgerAccountCurrencies = new Map<string, number>();
  let currencyFilter = "";

  if (currency) {
    uniqueLedgerAccountCurrencies.set(currency, 0); // Exponent is ignored.
    currencyFilter = currency;
  }

  return { uniqueLedgerAccountCurrencies, currencyFilter };
}
