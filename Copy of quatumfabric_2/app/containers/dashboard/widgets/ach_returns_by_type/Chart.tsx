import React, { useEffect } from "react";
import { ResponsiveContainer, TooltipProps } from "recharts";
import moment from "moment";
import { ChartLoader, Clickable, LineChart } from "~/common/ui-components";
import {
  NachaReturnCountsByCodeQuery,
  ReturnCodes,
  ReturnCodesQuery,
} from "~/generated/dashboard/graphqlSchema";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import { ReturnsByTypeChartDataPoint } from "./hooks/useData";
import { ReturnsByTypeFilters } from "./hooks/useFilters";
import { ReturnTypeEnum } from "./Utils";

const CHART_HEIGHT = 300;

interface CustomTooltipProps extends TooltipProps {
  returnCodes: ReturnCodes | undefined;
  returnType: ReturnTypeEnum;
}

function CustomTooltip({
  active,
  payload,
  returnCodes,
  returnType,
}: CustomTooltipProps) {
  if (!active || !payload) return null;
  if (!returnCodes) return null;

  const data = payload[0].payload as ReturnsByTypeChartDataPoint;

  const displayAdministrativeReturns =
    returnType === ReturnTypeEnum.OverallNACHA ||
    returnType === ReturnTypeEnum.AdministrativeNACHA;
  const displayUnauthorizedDebits =
    returnType === ReturnTypeEnum.OverallNACHA ||
    returnType === ReturnTypeEnum.UnauthorizedNACHA;

  const numOfAdministrativeReturns = data.numAdministrativeReturns;
  const numOfUnauthorizedDebits = data.numUnauthorizedDebits;

  return (
    <table className="rounded-md border bg-white p-4">
      <tbody>
        {displayAdministrativeReturns ? (
          <>
            <tr>
              <th className="text-left text-gray-500">
                Total Administrative Returns
              </th>
              <td className="pl-6">{numOfAdministrativeReturns}</td>
            </tr>
            {returnCodes.administrative.map((returnCode) =>
              data[returnCode] > 0 ? (
                <tr>
                  <th className="text-left text-gray-500">{returnCode}</th>
                  <td className="pl-6">{data[returnCode]}</td>
                </tr>
              ) : null,
            )}
          </>
        ) : null}
        {displayUnauthorizedDebits ? (
          <>
            <tr>
              <th className="text-left text-gray-500">
                Total Unauthorized Debits
              </th>
              <td className="pl-6">{numOfUnauthorizedDebits}</td>
            </tr>
            {returnCodes.unauthorized.map((returnCode) =>
              data[returnCode] > 0 ? (
                <tr>
                  <th className="text-left text-gray-500">{returnCode}</th>
                  <td className="pl-6">{data[returnCode]}</td>
                </tr>
              ) : null,
            )}
          </>
        ) : null}
        <tr>
          <th className="text-left text-gray-500">Date</th>
          <td className="pl-6">{moment(data.date).format("MMM D, YYYY")}</td>
        </tr>
      </tbody>
    </table>
  );
}

function getDateFormatKey(numTicks) {
  if (numTicks < 8) {
    return "dateLong";
  }

  if (numTicks === 8) {
    return "dateShort";
  }

  return "dateShortest";
}

interface ReturnsByTypeChartProps {
  chartData: ReturnsByTypeChartDataPoint[];
  returnCodes: ReturnCodes | undefined;
  filters: ReturnsByTypeFilters;
}

function ReturnsByTypeChart({
  chartData,
  returnCodes,
  filters,
}: ReturnsByTypeChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={chartData}
        dataMapping={[
          {
            color: "#1174C6",
            key: filters.returnType,
          },
        ]}
        height={CHART_HEIGHT}
        xAxisProps={{
          dataKey: getDateFormatKey(chartData.length),
        }}
        yAxisProps={{
          width: 40,
        }}
        tooltipComponent={
          <CustomTooltip
            returnCodes={returnCodes}
            returnType={filters.returnType}
          />
        }
      />
    </ResponsiveContainer>
  );
}

interface ReturnCodesLegendProps {
  returnCodesData: ReturnCodesQuery | undefined;
  returnType: ReturnTypeEnum;
  data: NachaReturnCountsByCodeQuery | undefined;
  loading: boolean;
}

export function ReturnCodesLegend({
  returnCodesData,
  returnType,
  data,
  loading,
}: ReturnCodesLegendProps) {
  const allReturnCodes: Record<string, { count: number; reason: string }> = {};

  if (!loading && data) {
    data.nachaReturnCountsByCode.edges.forEach(({ node }) => {
      node.codes.forEach((returnCodeCount) => {
        if (returnCodeCount.code in allReturnCodes) {
          allReturnCodes[returnCodeCount.code].count += returnCodeCount.count;
        } else {
          allReturnCodes[returnCodeCount.code] = {
            count: returnCodeCount.count,
            reason: returnCodeCount.reason,
          };
        }
      });
    });
  }

  const filteredReturnCodes = () => {
    if (returnCodesData) {
      switch (returnType) {
        case ReturnTypeEnum.AdministrativeNACHA:
          return Object.keys(allReturnCodes)
            .filter((key) =>
              returnCodesData.returnCodes.administrative.includes(key),
            )
            .reduce(
              (cur, key) => Object.assign(cur, { [key]: allReturnCodes[key] }),
              {},
            );
        case ReturnTypeEnum.UnauthorizedNACHA:
          return Object.keys(allReturnCodes)
            .filter((key) =>
              returnCodesData.returnCodes.unauthorized.includes(key),
            )
            .reduce(
              (cur, key) =>
                Object.assign(cur, {
                  [key]: allReturnCodes[key],
                }),
              {},
            );
        default:
          return Object.keys(allReturnCodes)
            .filter((key) => returnCodesData.returnCodes.all.includes(key))
            .reduce(
              (cur, key) =>
                Object.assign(cur, {
                  [key]: allReturnCodes[key],
                }),
              {},
            );
      }
    }

    return allReturnCodes;
  };

  useEffect(() => {}, [returnType]);

  return (
    <div className="grid gap-x-4 gap-y-2 mint-sm:grid-cols-2">
      {Object.keys(filteredReturnCodes()).map((key) => (
        <Clickable onClick={(e) => handleLinkClick(`/returns?code=${key}`, e)}>
          <div className="flex items-center justify-between gap-2 bg-gray-25 p-2 text-xs text-gray-700 transition-all duration-75 ease-in-out hover:bg-gray-50 active:bg-gray-100">
            <div className="flex gap-2">
              <div className="self-center">{key}</div>
              <div className="self-center">{allReturnCodes[key].reason}</div>
            </div>
            <div className="self-center font-medium">
              {filteredReturnCodes()[key].count}
            </div>
          </div>
        </Clickable>
      ))}
    </div>
  );
}

interface ReturnsByTypeLineChartWrapperProps {
  filters: ReturnsByTypeFilters;
  data: NachaReturnCountsByCodeQuery | undefined;
  loading: boolean;
  returnCodesData: ReturnCodesQuery | undefined;
}

export default function ReturnsByTypeLineChartWrapper({
  filters,
  data,
  loading,
  returnCodesData,
}: ReturnsByTypeLineChartWrapperProps) {
  if (loading) {
    return (
      <ResponsiveContainer
        height={CHART_HEIGHT}
        className="flex flex-row items-center justify-center"
      >
        <ChartLoader />
      </ResponsiveContainer>
    );
  }

  const chartData =
    loading || !data
      ? []
      : data.nachaReturnCountsByCode.edges.map(({ node }) => {
          const countsByCode = node.codes.reduce((acc, returnCodeCount) => {
            acc[returnCodeCount.code] = returnCodeCount.count;
            return acc;
          }, {});

          const date = moment(node.date);

          return {
            ...node,
            ...countsByCode,
            totalNumOfReturns:
              node.numAdministrativeReturns + node.numUnauthorizedDebits,
            dateShortest: date.format("M/D"),
            dateShort: date.format("MMM D"),
            dateLong: date.format("ddd, MMM D"),
          };
        });

  let totalNachaReturns = 0;
  let totalAdministrativeNachaReturns = 0;
  let totalUnauthorizedNachaReturns = 0;

  if (!loading && data) {
    data.nachaReturnCountsByCode.edges.forEach(({ node }) => {
      totalNachaReturns +=
        node.numAdministrativeReturns + node.numUnauthorizedDebits;
      totalAdministrativeNachaReturns += node.numAdministrativeReturns;
      totalUnauthorizedNachaReturns += node.numUnauthorizedDebits;
    });
  }

  const countOfReturns = (returnType) => {
    switch (returnType) {
      case ReturnTypeEnum.AdministrativeNACHA:
        return `Total Administrative NACHA Returns - ${totalAdministrativeNachaReturns}`;
      case ReturnTypeEnum.UnauthorizedNACHA:
        return `Total Unauthorized NACHA Returns - ${totalUnauthorizedNachaReturns}`;
      default:
        return `Total NACHA Returns - ${totalNachaReturns}`;
    }
  };

  return (
    <>
      <div className="flex flex-col items-center">
        <ResponsiveContainer
          height={CHART_HEIGHT}
          className="flex flex-row items-center justify-center"
        >
          <ReturnsByTypeChart
            chartData={chartData}
            returnCodes={returnCodesData?.returnCodes}
            filters={filters}
          />
        </ResponsiveContainer>
        <span className="text-xs font-medium text-gray-700">
          {countOfReturns(filters.returnType)}
        </span>
      </div>
      <div className="mt-4">
        <ReturnCodesLegend
          returnCodesData={returnCodesData}
          returnType={filters.returnType}
          data={data}
          loading={loading}
        />
      </div>
    </>
  );
}
