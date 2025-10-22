import React from "react";
import {
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  Legend,
} from "recharts";
import moment from "moment";
import {
  CustomTooltip,
  GenericJoinedDataType,
  LinearGradient,
  intervalFrequency,
  renderLegend,
} from "../CashPlanningUtils";
import abbreviateAmount from "../../../../common/utilities/abbreviateAmount";
import {
  XAxisProps,
  YAxisProps,
} from "../../../../common/styles/cash_management/charts";

interface Props {
  data: GenericJoinedDataType[];
  currency: string;
}

const LEGEND_KEYS = {
  Balance: {
    stroke: "white",
    fill: "#7E9983",
  },
  "Projected Balance": {
    stroke: "white",
    fill: "#7E998399",
  },
};

export default function ExpectedBalanceAreaChart({ data, currency }: Props) {
  const historicalDataPoints = data.filter(
    (obj) => obj.__typename === "HistoricalCashFlow",
  );

  const gradientOffset = () => {
    const undefinedCount = data.filter(
      (obj) => obj.endingBalance === undefined,
    ).length;

    // Maintain the area chart color divider even when there's undefined balances
    const count = historicalDataPoints.length - undefinedCount;
    const percentDivider = (count - 1) / (data.length - 1);

    return String(percentDivider);
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ right: 15 }}>
        <defs>
          <LinearGradient offset={gradientOffset()} />
        </defs>
        <XAxis
          dataKey="date"
          interval={intervalFrequency(data.length)}
          tickFormatter={(date: string) => moment(date).format("M/D")}
          {...XAxisProps}
        />
        <YAxis
          tickFormatter={(amount: number) =>
            abbreviateAmount(amount / 100.0, currency)
          }
          {...YAxisProps}
        />
        <Tooltip
          content={
            <CustomTooltip
              mappings={{
                "Ending Balance": "endingBalance",
              }}
              currency={currency}
            />
          }
        />
        <Area
          dataKey="endingBalance"
          stroke="#7E9983"
          fillOpacity={1}
          fill="url(#fillColor)"
          dot
        />
        <Legend content={renderLegend(LEGEND_KEYS, 15, 5)} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
