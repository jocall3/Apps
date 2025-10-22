import moment, { Moment } from "moment";
import colors from "~/common/styles/colors";
import {
  DateFilterInput,
  TimeUnitEnum,
} from "~/generated/dashboard/graphqlSchema";

export enum BalanceTypeEnum {
  CurrentAvailable = "current_available",
  ClosingAvailable = "closing_available",
  CurrentLedger = "current_ledger",
  ClosingLedger = "closing_ledger",
}

export const defaultBalanceTypeOptions = [
  { value: BalanceTypeEnum.CurrentAvailable, label: "Current Available" },
  { value: BalanceTypeEnum.ClosingAvailable, label: "Closing Available" },
  { value: BalanceTypeEnum.CurrentLedger, label: "Current Ledger" },
  { value: BalanceTypeEnum.ClosingLedger, label: "Closing Ledger" },
];

export interface BalanceByDate {
  [asOfDate: string]: {
    [groupName: string]: number | string;
  };
}

export interface ChartDataPoint {
  [groupName: string]: unknown;
  date: Moment;
  dateShort: string;
  dateShortest: string;
  dayOfWeekShort: string;
  dayOfWeek: string;
  month: string;
}

export interface HistoricalBalance {
  entityId?: string;
  entityName?: string;
  balanceType: string;
  amount?: number | null | undefined;
  prettyAmount: string;
  asOfDate: string;
  [key: string]: unknown; // optional additional properties
}

export const chartColors = [
  { category: colors.categorical["1"], text: colors.white },
  { category: colors.categorical["2"], text: colors.gray[900] },
  { category: colors.categorical["3"], text: colors.white },
  { category: colors.categorical["4"], text: colors.white },
  { category: colors.categorical["5"], text: colors.white },
  { category: colors.categorical["6"], text: colors.gray[900] },
  { category: colors.categorical["7"], text: colors.gray[900] },
  { category: colors.categorical["8"], text: colors.gray[900] },
];

export const dateKey = (dateRange: DateFilterInput) => {
  const { inTheLast, gte, lte } = dateRange;

  if (inTheLast) {
    if (
      inTheLast.unit === TimeUnitEnum.Months &&
      inTheLast.amount &&
      inTheLast.amount > 3
    ) {
      return "month";
    }
    if (
      inTheLast.unit === TimeUnitEnum.Months &&
      inTheLast.amount &&
      inTheLast.amount >= 1
    ) {
      return "dateShortest";
    }
    if (inTheLast.unit === TimeUnitEnum.Years) {
      return "month";
    }
  }

  if (gte) {
    const end = lte || moment();
    const diff = moment(end).diff(moment(gte), "days");

    if (diff >= 90) {
      return "month";
    }
    if (diff > 30) {
      return "dayShortest";
    }
  }

  return "dateShort";
};
