import React from "react";
import moment from "moment";
import { Rectangle, TooltipProps } from "recharts";
import { get } from "lodash";
import colors from "../../../common/styles/colors";
import {
  TimeFormatEnum,
  TimeUnitEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { formatAmount } from "../../../common/utilities/formatAmount";

export const TYPE_NAME = {
  HISTORICAL: "HistoricalCashFlow",
  EXPECTED: "ExpectedCashFlowByDate",
};

export interface HistoricalBalanceType {
  asOfDate: string;
  amount: number;
}

export const DATE_RANGE_FILTER_OPTIONS = [
  {
    value: "nextWeek",
    label: "Next 7 Days",
    dateRange: {
      inTheNext: { unit: TimeUnitEnum.Weeks, amount: "1" },
      format: TimeFormatEnum.Duration,
    },
  },
  {
    value: "nextMonth",
    label: "Next 30 Days",
    dateRange: {
      inTheNext: { unit: TimeUnitEnum.Days, amount: "30" },
      format: TimeFormatEnum.Duration,
    },
  },
  {
    value: "nextYear",
    label: "Next 90 Days",
    dateRange: {
      inTheNext: { unit: TimeUnitEnum.Days, amount: "90" },
      format: TimeFormatEnum.Duration,
    },
  },
];

export const intervalFrequency = (dataLength: number) =>
  dataLength <= 9 ? 0 : 1;

export interface GenericJoinedDataType {
  __typename?: string | undefined;
  date: string;
  endingBalance?: number | null | undefined;
  // This is both historical/expected inflow & outflow. Saves us some data transformation work :shrug:
  expectedInflows: {
    total: number;
  };
  expectedOutflows: {
    total: number;
  };
  netChange: number;
  [key: string]: unknown;
}

export const renderLegend = (
  mapping: Record<string, object>,
  width: number,
  height: number,
) => (
  <div>
    <ul className="mt-4 flex flex-row gap-4">
      {Object.keys(mapping).map((key: string) => (
        <li key={key} className="flex flex-row items-center gap-2">
          <svg height={height} width={width}>
            <Rectangle
              x={0}
              y={0}
              height={height}
              width={width}
              radius={[2, 2, 2, 2]}
              strokeWidth={2}
              {...mapping[key]}
            />
          </svg>
          <p>{key}</p>
        </li>
      ))}
    </ul>
    <p className="mt-2 text-left text-gray-300">
      (Historical data is displayed for the past 2 days only)
    </p>
  </div>
);

interface CustomTooltipProps extends TooltipProps {
  mappings: Record<string, string>;
  currency: string;
}

// Renders custom tooltip that uses an object (ie. `mappings`) of
// JSON paths to define where to grab values from in the payload.
// This also specifies "Historical" or "Expected" in the tooltip depending on typename.
export function CustomTooltip({
  active,
  payload,
  mappings,
  currency,
}: CustomTooltipProps) {
  if (!active || !payload || !payload[0]) return null;

  const data = payload[0].payload as GenericJoinedDataType;

  return (
    <div className="rounded-md border bg-white p-4 drop-shadow-md">
      <div className="flex flex-col gap-2">
        <div>
          <p className="font-medium">
            {moment(data.date).format("MMM D YYYY")}
          </p>
          {Object.keys(mappings).map((title: string) => (
            <span key={mappings[title]} className="flex flex-row gap-2">
              {data.__typename === TYPE_NAME.HISTORICAL
                ? "Current"
                : "Expected"}{" "}
              {title}:
              <code>
                {formatAmount(Number(get(data, mappings[title])), currency)}
              </code>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LinearGradient({ offset }: { offset: string }) {
  return (
    <linearGradient id="fillColor" x1="0" y1="0" x2="1" y2="0">
      <stop offset={offset} stopColor="#7E9983" stopOpacity={0.6} />
      <stop offset={offset} stopColor="#7E998399" stopOpacity={0.2} />
    </linearGradient>
  );
}

export function HatchPattern() {
  return (
    <>
      <pattern
        id="expected_inflow"
        patternUnits="userSpaceOnUse"
        width="10"
        height="10"
      >
        <line
          x1="-10"
          y1="10"
          x2="0"
          y2="0"
          strokeLinecap="square"
          strokeLinejoin="miter"
          fill={colors.categorical["7"]}
          stroke={colors.categorical["7"]}
        />
        <line
          x1="0"
          y1="10"
          x2="10"
          y2="0"
          strokeLinecap="square"
          strokeLinejoin="miter"
          fill={colors.categorical["7"]}
          stroke={colors.categorical["7"]}
        />
        <line
          x1="10"
          y1="10"
          x2="20"
          y2="0"
          strokeLinecap="square"
          strokeLinejoin="miter"
          fill={colors.categorical["7"]}
          stroke={colors.categorical["7"]}
        />
      </pattern>
      <pattern
        id="expected_outflow"
        patternUnits="userSpaceOnUse"
        width="10"
        height="10"
      >
        <line
          strokeLinecap="square"
          strokeLinejoin="miter"
          x1="-10"
          y1="10"
          x2="0"
          y2="0"
          fill={colors.qualitative.neutral}
          stroke={colors.qualitative.neutral}
        />
        <line
          strokeLinecap="square"
          strokeLinejoin="miter"
          x1="0"
          y1="10"
          x2="10"
          y2="0"
          fill={colors.qualitative.neutral}
          stroke={colors.qualitative.neutral}
        />
        <line
          strokeLinecap="square"
          strokeLinejoin="miter"
          x1="10"
          y1="10"
          x2="20"
          y2="0"
          fill={colors.qualitative.neutral}
          stroke={colors.qualitative.neutral}
        />
      </pattern>
    </>
  );
}
