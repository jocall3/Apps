import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { v4 } from "uuid";
import {
  PageHeader,
  DateRangeFormValues,
  LoadingLine,
  Layout,
} from "../../../common/ui-components";
import { useConnectionViewQuery } from "../../../generated/dashboard/graphqlSchema";
import AccountsOverviewBar from "../dashboard/widgets/reconciliation_overview/Widget";
import MoveMoneyDropdown from "../../components/MoveMoneyDropdown";
import CurrencyDropdown from "../../components/CurrencyDropdown";
import SearchableBalanceFeed from "../dashboard/SearchableBalanceFeed";
import DateSearch from "../../components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "../reconciliation/utils";
import { ACCOUNT_ACTIONS } from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";
import HistoricalBalanceChartForGroups from "../account_groups/historical_balances_chart/HistoricalBalanceChartForGroups";
import { GroupTypeEnum } from "../../../common/utilities/groupBy";

type RouterProps = {
  match: {
    params: {
      entity: string;
      currency?: string;
    };
  };
};

const defaultCrumbs = [{ name: "Cash Management", path: "/accounts" }];

export default function ConnectionView({
  match: {
    params: { entity, currency },
  },
}: RouterProps) {
  const [selectedCurrency, setSelectedCurrency] = React.useState<
    string | undefined
  >(currency);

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

  const handleSelectedCurrencyChange = (newCurrency: string | null) => {
    if (newCurrency === null) return;
    setSelectedCurrency(newCurrency);
    const newUrl = `${
      window.location.origin
    }/accounts/connections/${entity}/${newCurrency.toLowerCase()}`;
    window.history.replaceState({}, "", newUrl);
  };

  const [title, setTitle] = React.useState<string | undefined>("");

  const [crumbs, setCrumbs] =
    React.useState<{ name: string; path?: string }[]>(defaultCrumbs);
  const [currencies, setCurrencies] = React.useState<string[]>([]);

  const { data, loading } = useConnectionViewQuery({
    variables: {
      entity,
    },
  });

  useEffect(() => {
    if (!data?.connection) return;
    const vendorName =
      data?.connection?.nickname || data.connection?.vendor?.name;

    if (vendorName) {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      const newTitle = `${vendorName} (${selectedCurrency?.toUpperCase()})`;
      setCrumbs([...defaultCrumbs, { name: newTitle }]);
      setTitle(newTitle);
    }
  }, [data?.connection, selectedCurrency]);

  // Hook to update the selected currency if one is not given in the url
  useEffect(() => {
    if (!data?.connection) return;
    if (selectedCurrency) {
      const newUrl = `${
        window.location.origin
      }/accounts/connections/${entity}/${selectedCurrency.toLowerCase()}`;
      window.history.replaceState({}, "", newUrl);
    }
  }, [selectedCurrency, currency, data?.connection, entity]);

  useEffect(() => {
    if (!data?.connection) return;
    const vendorName =
      data?.connection?.nickname || data.connection?.vendor?.name;

    if (vendorName) {
      const connectionCurrencies = data?.connection?.currencies;
      setCurrencies(connectionCurrencies);

      if (
        selectedCurrency === undefined &&
        currencies &&
        currencies.length > 0
      ) {
        setSelectedCurrency(currencies[0].toUpperCase());
      }

      if (selectedCurrency) {
        setTitle(`${vendorName} (${selectedCurrency?.toUpperCase()})`);
      }
    }
  }, [data?.connection, selectedCurrency, currencies]);

  const balanceCurrency = selectedCurrency ?? currency ?? "USD";
  const connectionId = data?.connection?.id;

  return (
    <PageHeader
      title={title as string}
      loading={loading}
      crumbs={crumbs}
      right={<MoveMoneyDropdown />}
    >
      <>
        {loading && <LoadingLine noHeight />}
        <div className="flex flex-row items-center gap-4">
          <DateSearch
            key={v4()}
            query={query}
            field="dateRange"
            options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
            updateQuery={(input: Record<string, DateRangeFormValues>) => {
              Cookies.set("globalDateRange", JSON.stringify(input.dateRange), {
                expires: 7,
              });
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
            selectedCurrency={selectedCurrency?.toUpperCase() as string}
            setSelectedCurrency={handleSelectedCurrencyChange}
            // reset label to be empty when currency changes
            setGlobalDateFilterLabel={() => setDateRangeDefaultLabel("")}
          />
        </div>

        {selectedCurrency && connectionId && query.dateRange && (
          <>
            <AccountsOverviewBar
              entityId={connectionId}
              entityType="Connection"
              currency={selectedCurrency.toUpperCase()}
              dateRange={query.dateRange}
              setGlobalDateFilterLabel={setGlobalDateFilterLabel}
            />
            <Layout
              primaryContent={
                <HistoricalBalanceChartForGroups
                  currency={balanceCurrency.toUpperCase()}
                  defaultEntityId={connectionId}
                  dateRange={query.dateRange}
                  setGlobalDateFilterLabel={setGlobalDateFilterLabel}
                  defaultGroupBy={GroupTypeEnum.Banks}
                  showGroupByDropdown={false}
                  showEntitySelectorDropdown={false}
                />
              }
            />
          </>
        )}
        {selectedCurrency && connectionId && (
          <SearchableBalanceFeed
            connectionId={connectionId}
            currencies={[selectedCurrency.toUpperCase()]}
            hideFilters
          />
        )}
      </>
    </PageHeader>
  );
}
