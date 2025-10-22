import moment from "moment";
import {
  DateFilterInput,
  TimeUnitEnum,
} from "~/generated/dashboard/graphqlSchema";

export enum ReturnTypeEnum {
  OverallNACHA = "totalNumOfReturns",
  UnauthorizedNACHA = "numUnauthorizedDebits",
  AdministrativeNACHA = "numAdministrativeReturns",
}

export const defaultReturnTypeOptions = [
  { value: ReturnTypeEnum.OverallNACHA, label: "Overall NACHA Returns" },
  {
    value: ReturnTypeEnum.UnauthorizedNACHA,
    label: "Unauthorized NACHA Returns",
  },
  {
    value: ReturnTypeEnum.AdministrativeNACHA,
    label: "Administrative NACHA Returns",
  },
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
