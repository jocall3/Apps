/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable array-callback-return */
/* eslint-disable react/no-unstable-nested-components */

import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import { Table, ConfigProvider } from "antd";
import "./CashPlanningTable.css";
import { v4 as uuidv4 } from "uuid";
import { startCase } from "lodash";
import { Button, Icon } from "../../../common/ui-components";
import {
  ExpectedCashFlow,
  GroupedExpectedCashFlow,
} from "../../../generated/dashboard/graphqlSchema";
import { formatAmount } from "../../../common/utilities/formatAmount";
import trackEvent from "../../../common/utilities/trackEvent";
import { CASH_PLANNING_ACTIONS } from "../../../common/constants/analytics";

enum CashFlowType {
  Inflow = "inflow",
  Outflow = "outflow",
}

interface RowType extends Record<string, unknown> {
  key: string;
  name: string;
  expanded?: boolean;
}

function renderColumn(value: string, record: Record<string, string>) {
  return record.path ? (
    <a className="font-normal" href={record.path}>
      {value}
    </a>
  ) : (
    <p>{value}</p>
  );
}

function formatNetChangeChildren(
  groupedExpectedCashFlowByAccount: ExpectedCashFlow[] | undefined,
  currency: string,
  type: CashFlowType,
) {
  const groupedExpectedCashFlowIdToDetailsMapping = {};

  groupedExpectedCashFlowByAccount?.forEach(
    (groupedExpectedCashFlowByAccountDetails) => {
      groupedExpectedCashFlowByAccountDetails.byDate?.forEach(
        (byDateAccountDetails) => {
          const totalInflow = formatAmount(
            Number(byDateAccountDetails.expectedInflows.total),
            currency,
          );
          const totalOutflow = formatAmount(
            Number(byDateAccountDetails.expectedOutflows.total),
            currency,
          );

          if (
            groupedExpectedCashFlowIdToDetailsMapping[
              groupedExpectedCashFlowByAccountDetails.id
            ]
          ) {
            const previousDetails =
              groupedExpectedCashFlowIdToDetailsMapping[
                groupedExpectedCashFlowByAccountDetails.id
              ];
            groupedExpectedCashFlowIdToDetailsMapping[
              groupedExpectedCashFlowByAccountDetails.id
            ] = {
              ...previousDetails,
              [byDateAccountDetails.date]:
                type === CashFlowType.Inflow ? totalInflow : totalOutflow,
            };
          } else {
            groupedExpectedCashFlowIdToDetailsMapping[
              groupedExpectedCashFlowByAccountDetails.id
            ] = {
              key: `${groupedExpectedCashFlowByAccountDetails.id}-total-${type}`,
              name: groupedExpectedCashFlowByAccountDetails.account.bestName,
              path: groupedExpectedCashFlowByAccountDetails.account.path,
              leafNode: true,
              [byDateAccountDetails.date]:
                type === CashFlowType.Inflow ? totalInflow : totalOutflow,
            };
          }
        },
      );
    },
  );

  return Object.values(groupedExpectedCashFlowIdToDetailsMapping);
}

function formatAccountNetChangeChildren(
  groupedExpectedCashFlowByAccount: ExpectedCashFlow,
  type: CashFlowType,
) {
  const groupedExpectedCashFlowCategoryToDetailsMapping = {};
  const moneyInOutTotalByDate = {};

  if (groupedExpectedCashFlowByAccount) {
    const account = groupedExpectedCashFlowByAccount;

    account?.byDate?.forEach((accountOnDate) => {
      const flowType =
        type === CashFlowType.Inflow
          ? accountOnDate?.expectedInflows
          : accountOnDate?.expectedOutflows;
      moneyInOutTotalByDate[accountOnDate.date] = formatAmount(
        Number(flowType.total),
        account.currency,
      );
      flowType.categories?.forEach((category) => {
        if (
          groupedExpectedCashFlowCategoryToDetailsMapping[category.category]
        ) {
          const previousDetails =
            groupedExpectedCashFlowCategoryToDetailsMapping[category.category];
          groupedExpectedCashFlowCategoryToDetailsMapping[category.category] = {
            ...previousDetails,
            [accountOnDate.date]: formatAmount(
              Number(category.amount),
              account.currency,
            ),
          };
        } else {
          groupedExpectedCashFlowCategoryToDetailsMapping[category.category] = {
            key: `${groupedExpectedCashFlowByAccount.id}-${account.currency}-${type}-${category.category}-category`,
            name: startCase(category.category),
            path: "",
            leafNode: true,
            [accountOnDate.date]: formatAmount(
              Number(category.amount),
              account.currency,
            ),
          };
        }
      });
    });
  }

  return {
    ...moneyInOutTotalByDate,
    children: Object.values(groupedExpectedCashFlowCategoryToDetailsMapping),
  };
}

interface ColumnType {
  key: string;
  title: string;
  dataIndex: string;
  render?: (value, record) => JSX.Element;
}

function formatgroupedExpectedCashFlowAccountsData(
  accountsData: GroupedExpectedCashFlow[] | undefined,
) {
  let columns: ColumnType[] = [];
  let data: RowType[] = [];

  if (accountsData) {
    accountsData.forEach((groupedExpectedCashFlow) => {
      const { currency } = groupedExpectedCashFlow;

      columns = groupedExpectedCashFlow.byDate.map(
        (groupedExpectedCashFlowByDate) => ({
          key: `${groupedExpectedCashFlow.groupId}-${currency}-${groupedExpectedCashFlowByDate?.date}-col`,
          title: moment(groupedExpectedCashFlowByDate?.date).format("M/D/YYYY"),
          dataIndex: groupedExpectedCashFlowByDate?.date,
          render: (value: string, record: Record<string, string>) =>
            record.leafNode ? (
              <p className="font-normal">{value}</p>
            ) : (
              <p className="font-medium">{value}</p>
            ),
        }),
      );

      columns = [
        {
          key: `${groupedExpectedCashFlow.groupId}-${currency}-connection-col`,
          title:
            groupedExpectedCashFlow.groupType === "Connection"
              ? "Bank Name"
              : "Group Name",
          dataIndex: "name",
          render: (value: string, record: Record<string, string>) =>
            renderColumn(value, record),
        },
        ...columns,
      ];

      const groupingNameToDetailsMapping = {
        "Starting Balance": {
          key: `${groupedExpectedCashFlow.groupId}-${currency}-starting-balance`,
          name: "Starting Balance",
        },
        "Net Change": {
          key: `${groupedExpectedCashFlow.groupId}-${currency}-net-change`,
          name: "Net Change",
          children: [
            {
              key: `${groupedExpectedCashFlow.groupId}-${currency}-money-in`,
              name: "Money In",
              children: formatNetChangeChildren(
                groupedExpectedCashFlow.byAccount,
                currency,
                CashFlowType.Inflow,
              ),
            },
            {
              key: `${groupedExpectedCashFlow.groupId}-${currency}-money-out`,
              name: "Money Out",
              children: formatNetChangeChildren(
                groupedExpectedCashFlow.byAccount,
                currency,
                CashFlowType.Outflow,
              ),
            },
          ],
        },
        "Expected Balance": {
          key: `${groupedExpectedCashFlow.groupId}-${currency}-expected-balance`,
          name: "Expected Balance",
        },
      };

      groupedExpectedCashFlow.byDate.forEach(
        (groupedExpectedCashFlowByDate) => {
          Object.entries(groupingNameToDetailsMapping).map(
            ([groupingName, groupingDetails]) => {
              if (groupingName === "Starting Balance") {
                groupingNameToDetailsMapping[groupingName] = {
                  ...groupingDetails,
                  [groupedExpectedCashFlowByDate.date]: formatAmount(
                    Number(groupedExpectedCashFlowByDate.startingBalance),
                    currency,
                  ),
                };
              } else if (groupingName === "Expected Balance") {
                groupingNameToDetailsMapping[groupingName] = {
                  ...groupingDetails,
                  [groupedExpectedCashFlowByDate.date]: formatAmount(
                    Number(groupedExpectedCashFlowByDate.endingBalance),
                    currency,
                  ),
                };
              } else if (groupingName === "Net Change") {
                // @ts-ignore
                groupingNameToDetailsMapping[groupingName] = {
                  ...groupingDetails,
                  [groupedExpectedCashFlowByDate.date]: formatAmount(
                    Number(groupedExpectedCashFlowByDate.totalNetChange),
                    currency,
                  ),
                  children: [
                    {
                      ...groupingNameToDetailsMapping[groupingName].children[0],
                      [groupedExpectedCashFlowByDate.date]: formatAmount(
                        Number(groupedExpectedCashFlowByDate.totalInflow),
                        currency,
                      ),
                    },
                    {
                      ...groupingNameToDetailsMapping[groupingName].children[1],
                      [groupedExpectedCashFlowByDate.date]: formatAmount(
                        Number(groupedExpectedCashFlowByDate.totalOutflow),
                        currency,
                      ),
                    },
                  ],
                };
              }
            },
          );
        },
      );

      const connectionChildren = Object.values(groupingNameToDetailsMapping);

      data = [
        {
          // @ts-ignore
          key: `${groupedExpectedCashFlow.groupId}-${currency}-connection-row`,
          name: groupedExpectedCashFlow.bestName || "N/A",
          expanded: true,
          children: connectionChildren,
        },
        ...data,
      ];
    });
  }

  return { columns, data };
}

function formatgroupedExpectedCashFlowAccountData(
  groupedExpectedCashFlow: ExpectedCashFlow | undefined,
) {
  let columns: ColumnType[] = [];
  let data: RowType[] = [];

  if (groupedExpectedCashFlow) {
    const currency: string = groupedExpectedCashFlow?.currency;

    columns = groupedExpectedCashFlow.byDate.map(
      (groupedExpectedCashFlowByDate) => ({
        key: `${groupedExpectedCashFlow.id}-${groupedExpectedCashFlow.currency}-${groupedExpectedCashFlowByDate.date}-col`,
        title: moment(groupedExpectedCashFlowByDate?.date).format("M/D/YYYY"),
        dataIndex: groupedExpectedCashFlowByDate?.date,
        render: (value: string, record: Record<string, string>) =>
          record.leafNode ? (
            <p className="font-normal">{value}</p>
          ) : (
            <p className="font-medium">{value}</p>
          ),
      }),
    );

    columns = [{ key: "", title: "", dataIndex: "name" }, ...columns];

    const groupingNameToDetailsMapping = {
      "Starting Balance": {
        key: `${groupedExpectedCashFlow.id}-${currency}-starting-balance-row`,
        name: "Starting Balance",
      },
      "Net Change": {
        key: `${groupedExpectedCashFlow.id}-${currency}-net-change-row`,
        name: "Net Change",
        children: [
          {
            key: `${groupedExpectedCashFlow.id}-${currency}-money-in-row`,
            name: "Money In",
            ...formatAccountNetChangeChildren(
              groupedExpectedCashFlow,
              CashFlowType.Inflow,
            ),
          },
          {
            key: `${groupedExpectedCashFlow.id}-${currency}-money-out-row`,
            name: "Money Out",
            ...formatAccountNetChangeChildren(
              groupedExpectedCashFlow,
              CashFlowType.Outflow,
            ),
          },
        ],
      },
      "Expected Balance": {
        key: `${groupedExpectedCashFlow.id}-${currency}-expected-balance-row`,
        name: "Expected Balance",
      },
    };

    groupedExpectedCashFlow.byDate.forEach((groupedExpectedCashFlowByDate) => {
      Object.entries(groupingNameToDetailsMapping).map(
        ([groupingName, groupingDetails]) => {
          if (groupingName === "Starting Balance") {
            groupingNameToDetailsMapping[groupingName] = {
              ...groupingDetails,
              [groupedExpectedCashFlowByDate.date]: formatAmount(
                Number(groupedExpectedCashFlowByDate.startingBalance),
                currency,
              ),
            };
          } else if (groupingName === "Expected Balance") {
            groupingNameToDetailsMapping[groupingName] = {
              ...groupingDetails,
              [groupedExpectedCashFlowByDate.date]: formatAmount(
                Number(groupedExpectedCashFlowByDate.endingBalance),
                currency,
              ),
            };
          } else if (groupingName === "Net Change") {
            // @ts-ignore
            groupingNameToDetailsMapping[groupingName] = {
              ...groupingDetails,
              [groupedExpectedCashFlowByDate.date]: formatAmount(
                Number(groupedExpectedCashFlowByDate.netChange),
                currency,
              ),
            };
          }
        },
      );
    });

    const connectionChildren = Object.values(groupingNameToDetailsMapping);

    data = connectionChildren;
  }

  return { columns, data };
}

interface Props {
  accountGroups?: GroupedExpectedCashFlow[];
  singleAccount?: ExpectedCashFlow;
  loading: boolean;
  searchComponents?: Array<
    Required<{
      component: React.ElementType;
    }> & {
      className?: string;
    }
  >;
}

export default function CashPlanningTable({
  accountGroups,
  singleAccount,
  loading,
  searchComponents,
}: Props) {
  const [expandedRowKeys, setExpandedRowKeys] = useState<Set<string>>(
    new Set(),
  );

  const groupedExpectedCashFlow = useMemo(() => {
    const nonEmptyGroups =
      accountGroups?.filter((group) => group.byAccount.length > 0) || [];

    return singleAccount
      ? formatgroupedExpectedCashFlowAccountData(singleAccount)
      : formatgroupedExpectedCashFlowAccountsData(nonEmptyGroups);
  }, [singleAccount, accountGroups]);

  // On data load, update the initial expanded rows.
  useEffect(() => {
    if (groupedExpectedCashFlow) {
      const keys: string[] = groupedExpectedCashFlow.data.map(
        (group) => group.key,
      );

      setExpandedRowKeys(new Set(keys));
    }
  }, [groupedExpectedCashFlow]);

  const onHandleExpand = (expanded: boolean, record: { key: string }) => {
    if (expanded) {
      setExpandedRowKeys((current) => new Set([...current, record.key]));
    } else if (expandedRowKeys.has(record.key)) {
      setExpandedRowKeys((current) => {
        current.delete(record.key);
        return new Set(current);
      });
    }
  };

  const renderHeader = () => (
    <div className="flex flex-row gap-1">
      <div className="flex grow flex-row items-center justify-between">
        {searchComponents?.map(({ component: Component, ...options }) => (
          <Component
            key={uuidv4()}
            classes="w-52 justify-center"
            {...options}
          />
        ))}
      </div>
      <Button
        onClick={() => {
          trackEvent(null, CASH_PLANNING_ACTIONS.EXPORT_TABLE_CLICKED);
          // eslint-disable-next-line no-alert
          alert(
            "Coming soon! To export this table, please contact support@moderntreasury.com.",
          );
        }}
      >
        <Icon iconName="download_to" color="currentColor" />
        Export
      </Button>
    </div>
  );

  return (
    <ConfigProvider>
      <div className="black overflow-hidden rounded-md border border-gray-100">
        <Table
          key="cash-planning-table"
          loading={loading}
          size="small"
          columns={groupedExpectedCashFlow.columns}
          // @ts-ignore
          dataSource={groupedExpectedCashFlow.data}
          pagination={false}
          // @ts-ignore
          title={renderHeader}
          expandable={{
            expandIcon: ({ expanded, onExpand, record }) =>
              // @ts-ignore
              record?.children ? (
                // @ts-ignore
                <Button onClick={(e) => onExpand(record, e)} buttonType="link">
                  <Icon
                    iconName={`${expanded ? "caret_down" : "caret_right"}`}
                    size="m"
                    className="group-hover:bg-blue-400 group-hover:fill-white"
                  />
                </Button>
              ) : (
                <span className="mr-px h-5 w-5 pl-3" />
              ),
            expandedRowKeys: Array.from(expandedRowKeys),
            onExpand: onHandleExpand,
          }}
          scroll={{ x: "max-content" }}
        />
      </div>
    </ConfigProvider>
  );
}
