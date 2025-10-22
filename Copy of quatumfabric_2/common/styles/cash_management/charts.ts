import colors from "../colors";

export const XAxisProps = {
  tick: {
    fill: "#6B7172",
    fontSize: "10px",
  },
  tickLine: false,
  axisLine: {
    fill: colors.gray[100],
    stroke: colors.gray[100],
  },
  // adds spacing between x-axis line and labels
  dy: 14,
};

export const YAxisProps = {
  tick: {
    fill: "#6B7172",
    fontSize: "10px",
  },
  tickLine: false,
  axisLine: false,
  // recharts has problems with y-axis aligning all the way to the left
  // https://github.com/recharts/recharts/issues/2027
  width: 40,
};
