import React from "react";
import { Legend, Line, LineChart, ResponsiveContainer } from "recharts";
import colors from "../../common/styles/colors";

const data: { x: number; y: number }[] = [];
for (let i = 0; i <= 720; i += 10) {
  data.push({ x: i, y: Math.sin((i * Math.PI) / 180) });
}

const renderCustomLegend = (content) => (
  <div className="flex flex-row justify-center pt-8 font-medium text-gray-700">
    <span>{content}</span>
  </div>
);

interface PlaceholderLineChartProps {
  content?: JSX.Element | string;
}

function PlaceholderLineChart({ content }: PlaceholderLineChartProps) {
  return (
    <ResponsiveContainer width="50%" height="50%">
      <LineChart data={data}>
        <Legend
          verticalAlign="bottom"
          align="center"
          content={renderCustomLegend(content)}
        />
        <Line
          dataKey="y"
          type="monotone"
          stroke={colors.gray[100]}
          dot={false}
          strokeWidth={4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default PlaceholderLineChart;
