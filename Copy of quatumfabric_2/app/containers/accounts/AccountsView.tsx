import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import { v4 } from "uuid";
import {
  PageHeader,
  Layout,
  SandboxGate,
  CreateEntityButton,
  DateRangeFormValues,
  ButtonClickEventTypes,
  Button,
} from "../../../common/ui-components";
import {
  CurrencyEnum,
  ExportObjectEnum,
  useAccountsAbilityQuery,
  useBalancesFeedCurrencyTotalsQuery,
} from "../../../generated/dashboard/graphqlSchema";
import HistoricalBalanceChartForGroups from "../account_groups/historical_balances_chart/HistoricalBalanceChartForGroups";
import HistoricalCashFlowChart from "../../components/transaction_cash_flow/HistoricalCashFlowChart";
import PaymentsByStatus from "../../components/PaymentsByStatus";
import AccountsOverviewBar from "../dashboard/widgets/reconciliation_overview/Widget";
import MoveMoneyDropdown from "../../components/MoveMoneyDropdown";
import CurrencyDropdown from "../../components/CurrencyDropdown";
import ExportDataButton, {
  ExportDataParams,
} from "../../components/ExportDataButton";
import SearchableBalanceFeed from "../dashboard/SearchableBalanceFeed";
import { ALL_ACCOUNTS_ID } from "../../constants";
import DateSearch from "../../components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "../reconciliation/utils";
import { ACCOUNT_ACTIONS } from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

function AccountsView() {
  const { loading, data, error } = useBalancesFeedCurrencyTotalsQuery();
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(
    CurrencyEnum.Usd,
  );
  const [query, setQuery] = useState(() => {
    const storedDateRange = Cookies.get("globalDateRange");
    if (storedDateRange) {
      return { dateRange: JSON.parse(storedDateRange) as DateRangeFormValues };
    }
    return { dateRange: ACCOUNT_DATE_RANGE_FILTER_OPTIONS[1].dateRange };
  });
  const [dateRangeDefaultLabel, setDateRangeDefaultLabel] = useState("");

  const setGlobalDateFilterLabel = () => {
    setDateRangeDefaultLabel("Mixed");
  };

  const currencies = useMemo(
    () =>
      loading || !data || error
        ? []
        : data?.balancesFeedCurrencyTotals?.edges.map(
            ({ node }) => node.currency,
          ),
    [loading, data, error],
  );

  useEffect(() => {
    setSelectedCurrency(currencies[0]);
  }, [currencies, setSelectedCurrency]);

  const exportDataParams: ExportDataParams = [
    {
      dropdownLabel: "Transactions",
      overrideExportableType: ExportObjectEnum.Transaction,
      params: {
        currency: selectedCurrency,
      },
    },
  ];

  const { data: abilityData } = useAccountsAbilityQuery();
  const isAccountsAdmin = abilityData?.abilities.accountsAdmin ?? false;

  const rightActions = (
    <div className="flex space-x-4">
      <ExportDataButton
        exportDataParams={exportDataParams}
        exportableType={ExportObjectEnum.Transaction}
      />
      <MoveMoneyDropdown />
      {isAccountsAdmin && (
        <Button
          buttonType="primary"
          onClick={(event: ButtonClickEventTypes) => {
            handleLinkClick("/file_imports", event);
          }}
        >
          Import Bank Files
        </Button>
      )}
      {isAccountsAdmin && (
        <SandboxGate>
          <CreateEntityButton
            entityToCreate="Sandbox Account"
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick("/accounts/sandbox/new", event);
            }}
          />
        </SandboxGate>
      )}
    </div>
  );
  return (
    <PageHeader loading={loading} right={rightActions} title="Cash Management">
      {selectedCurrency ? (
        <>
          <div className="flex flex-row items-center gap-2">
            <DateSearch
              anchorOrigin={{
                horizontal: "unset",
              }}
              key={v4()}
              query={query}
              field="dateRange"
              options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
              updateQuery={(input: Record<string, DateRangeFormValues>) => {
                Cookies.set(
                  "globalDateRange",
                  JSON.stringify(input.dateRange),
                  {
                    expires: 7,
                  },
                );
                setDateRangeDefaultLabel("");
                setQuery({ dateRange: input.dateRange });
                trackEvent(null, ACCOUNT_ACTIONS.CHANGED_GLOBAL_DATE_FILTER, {
                  path: window.location.pathname,
                });
              }}
              /** change label to "Mixed" without changing actual date range */
              defaultLabel={
                dateRangeDefaultLabel !== "" ? dateRangeDefaultLabel : undefined
              }
              showStartAndEndDateArrow={false}
              showIcon
            />
            <CurrencyDropdown
              currencies={currencies}
              selectedCurrency={selectedCurrency}
              setSelectedCurrency={setSelectedCurrency}
              // reset label to be empty when currency changes
              setGlobalDateFilterLabel={() => setDateRangeDefaultLabel("")}
            />
          </div>
          <AccountsOverviewBar
            entityId={ALL_ACCOUNTS_ID}
            entityType="InternalAccount"
            currency={selectedCurrency}
            dateRange={query.dateRange}
            setGlobalDateFilterLabel={setGlobalDateFilterLabel}
          />
          <Layout
            primaryContent={
              <HistoricalBalanceChartForGroups
                currency={selectedCurrency}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
            ratio="3/3"
          />
          <Layout
            primaryContent={
              <HistoricalCashFlowChart
                currency={selectedCurrency}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
            secondaryContent={
              <PaymentsByStatus
                currency={selectedCurrency}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
          />
          <Layout
            primaryContent={<SearchableBalanceFeed currencies={currencies} />}
            ratio="3/3"
          />
        </>
      ) : null}
    </PageHeader>
  );
}

export default AccountsView;
