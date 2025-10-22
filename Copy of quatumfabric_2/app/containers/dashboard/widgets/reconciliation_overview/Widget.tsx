import React, { useEffect, useState } from "react";
import moment from "moment";
import {
  DateRangeFormValues,
  LoadingLine,
  SelectField,
} from "~/common/ui-components";
import { useOverviewMetricsQuery } from "~/generated/dashboard/graphqlSchema";
import { ALL_ACCOUNTS_ID, ISO_CODES } from "~/app/constants";
import DateSearch, {
  dateSearchMapper,
} from "~/app/components/search/DateSearch";
import {
  ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
  formatCount,
} from "~/app/containers/reconciliation/utils";
import { ACCOUNT_ACTIONS } from "~/common/constants/analytics";
import { formatAmount } from "~/common/utilities/formatAmount";
import trackEvent from "../../../../../common/utilities/trackEvent";
import OverviewBar, { HeaderComponentType, OverviewCard } from "./OverviewBar";
import useQueryParams from "~/app/components/filter/useQueryParams";
import { TRANSACTION } from "~/generated/dashboard/types/resources";

interface OverviewMetricQueryType {
  dateRange: DateRangeFormValues;
  currency: string;
  entityId?: string;
  entityType?: string;
}

function lastUpdatedAt(dateValue: string | null | undefined) {
  if (!dateValue) {
    return "N/A";
  }
  const localTime = new Date(dateValue).toLocaleString();

  return (
    <div>
      <span data-tip={localTime}>{`As of ${moment(dateValue).format(
        "M/D",
      )}`}</span>
    </div>
  );
}

function prettyUnreconciledCount(
  reconciledCount: number | undefined,
  totalCount: number | undefined,
) {
  if (reconciledCount === 0 && totalCount === 0) return "0 of 0";
  if (reconciledCount === undefined || totalCount === undefined) {
    return "N/A";
  }

  return `${formatCount(totalCount - reconciledCount)} of ${formatCount(
    totalCount,
  )}`;
}

export default function AccountsOverviewBar({
  entityId = ALL_ACCOUNTS_ID,
  entityType = "InternalAccount",
  reconciliationFocus,
  currency = "USD",
  additionalFilters = [],
  setDateRange,
  dateRange,
  setGlobalDateFilterLabel,
  title,
}: {
  entityId?: string;
  entityType?: string;
  reconciliationFocus?: boolean;
  currency?: string;
  additionalFilters?: Array<string>;
  setDateRange?: ({ dateRange }: { dateRange: DateRangeFormValues }) => void;
  dateRange?: DateRangeFormValues;
  setGlobalDateFilterLabel?: () => void;
  title?: string;
}): React.JSX.Element {
  const [query, setQuery] = useState<OverviewMetricQueryType>({
    dateRange: dateRange || ACCOUNT_DATE_RANGE_FILTER_OPTIONS[1].dateRange,
    currency,
    entityType,
    entityId,
  });

  const { data, loading, error, refetch } = useOverviewMetricsQuery({
    variables: {
      ...query,
      dateRange: dateSearchMapper(query.dateRange),
    },
  });

  const [, setFilters] = useQueryParams();

  const handleRefetch = async (newQuery: OverviewMetricQueryType) => {
    setQuery({ ...newQuery });
    if (setDateRange) setDateRange({ dateRange: newQuery.dateRange });

    await refetch({
      ...newQuery,
      dateRange: dateSearchMapper(newQuery.dateRange),
    });
  };

  useEffect(() => {
    void handleRefetch({
      ...query,
      currency,
      ...(dateRange && { dateRange }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, dateRange]);

  const headerComponents: Array<HeaderComponentType> = [
    {
      field: "dateRange",
      query,
      options: ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
      component: DateSearch,
      isSearchable: false,
      updateQuery: (input: Record<string, DateRangeFormValues>) => {
        trackEvent(null, ACCOUNT_ACTIONS.CHANGED_WIDGET_DATE_FILTER, {
          widget: "Account Overviewbar",
        });
        void handleRefetch({ ...query, currency, dateRange: input.dateRange });
      },
      setGlobalDateFilterLabel,
      autoWidth: true,
      showStartAndEndDateArrow: false,
    },
  ];
  if (additionalFilters.includes("currency")) {
    headerComponents.push({
      field: "currency",
      query,
      component: SelectField,
      selectValue: query.currency,
      options: ISO_CODES.map((c) => ({ value: c, label: c })),
      handleChange: (value: string) => {
        trackEvent(null, ACCOUNT_ACTIONS.CHANGED_WIDGET_CURRENCY_FILTER, {
          widget: "Account Overviewbar",
        });
        void handleRefetch({ ...query, currency: value });
      },
      classes: "!min-w-0 w-20",
    });
  }

  const balanceData = data?.cashBalanceTotal.currentBalance?.find(
    (balance) => balance.currency === currency,
  );

  if (loading) {
    return (
      <div className="my-4 rounded border p-8 text-center text-gray-900">
        <div className="w-full">
          <LoadingLine />
        </div>
      </div>
    );
  }

  if (!data || !data.reconciliationMetric || error) {
    return (
      <div className="my-4 rounded border p-2 text-center text-gray-900">
        Unable to load metrics.
      </div>
    );
  }

  function buildTransactionsLink(
    params: Record<string, string | undefined | DateRangeFormValues>,
  ) {
    const defaultParams = {
      reconciled: "true",
      currency,
    };
    // if no entity ID is provided, assume we want to see transactions from all accounts
    let filters: Record<string, unknown> = {
      ...defaultParams,
      ...params,
      internalAccountIds: [ALL_ACCOUNTS_ID],
    };

    if (entityId && entityType === "Connection") {
      filters = {
        ...defaultParams,
        ...params,
        connectionId: [entityId],
      };
    }

    // Assume Entity is an InternalAccount if EntityType is not provided
    if (entityId && (!entityType || entityType === "InternalAccount")) {
      filters = {
        ...defaultParams,
        ...params,
        internalAccountIds: [entityId],
      };
    }

    const searchParams = setFilters(TRANSACTION, filters, false);
    const newURL = `?${searchParams.toString()}`;

    return `/transactions${newURL}`;
  }

  return (
    <OverviewBar headerComponents={headerComponents} title={title}>
      {reconciliationFocus ? (
        <OverviewCard
          title="Unreconciled Transactions"
          value={`${prettyUnreconciledCount(
            data.reconciliationMetric.reconciledTransactionCount ?? 0,
            data.reconciliationMetric.transactionCount ?? 0,
          )}`}
          link={buildTransactionsLink({
            reconciled: "false",
            asOfDate: query.dateRange,
          })}
        />
      ) : (
        <>
          <OverviewCard
            title="Available Balance"
            subheader={lastUpdatedAt(data?.cashBalanceTotal.updatedAt)}
            value={formatAmount(
              balanceData?.availableAmount as number,
              query.currency,
            )}
            copyableValue={
              ((balanceData?.availableAmount as number) / 100)?.toString() ||
              "N/A"
            }
          />
          <OverviewCard
            title="Prior-day Balance"
            subheader={lastUpdatedAt(data?.cashBalanceTotal.updatedAt)}
            value={formatAmount(
              balanceData?.ledgerAmount as number,
              query.currency,
            )}
            copyableValue={
              ((balanceData?.ledgerAmount as number) / 100)?.toString() || "N/A"
            }
          />
        </>
      )}
      <OverviewCard
        title="Unreconciled Transaction (%)"
        value={
          data?.reconciliationMetric.prettyPercentUnreconciledByCount || "N/A"
        }
        link={buildTransactionsLink({
          reconciled: "false",
          asOfDate: query.dateRange,
        })}
      />
      <OverviewCard
        title="Unreconciled Inflows"
        value={formatAmount(
          data.reconciliationMetric.totalUnreconciledInflows as number,
          query.currency,
        )}
        copyableValue={
          (
            (data.reconciliationMetric.totalUnreconciledInflows as number) / 100
          )?.toString() || "N/A"
        }
        link={buildTransactionsLink({
          reconciled: "false",
          direction: "credit",
          asOfDate: query.dateRange,
        })}
      />
      <OverviewCard
        title="Unreconciled Outflows"
        value={formatAmount(
          data.reconciliationMetric.totalUnreconciledOutflows as number,
          query.currency,
        )}
        copyableValue={
          (
            (data.reconciliationMetric.totalUnreconciledOutflows as number) /
            100
          )?.toString() || "N/A"
        }
        link={buildTransactionsLink({
          reconciled: "false",
          direction: "debit",
          asOfDate: query.dateRange,
        })}
      />
    </OverviewBar>
  );
}
