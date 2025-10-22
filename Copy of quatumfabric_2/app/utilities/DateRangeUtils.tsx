import moment from "moment";

export const DATE_RANGE_FILTERS = {
  PastDay: {
    value: "pastDay",
    label: "Past Day",
    dateRange: {
      gte: moment().subtract(1, "days").format(),
      lte: moment().format(),
    },
  },
  PastWeek: {
    value: "pastWeek",
    label: "Past Week",
    dateRange: {
      gte: moment().subtract(1, "weeks").format(),
      lte: moment().format(),
    },
  },
  PastMonth: {
    value: "pastMonth",
    label: "Past Month",
    dateRange: {
      gte: moment().subtract(1, "months").format(),
      lte: moment().format(),
    },
  },
  PastQuarter: {
    value: "pastQuarter",
    label: "Past Quarter",
    dateRange: {
      gte: moment().subtract(3, "months").format(),
      lte: moment().format(),
    },
  },
  PastYear: {
    value: "pastYear",
    label: "Past Year",
    dateRange: {
      gte: moment().subtract(1, "year").format(),
      lte: moment().format(),
    },
  },
};

export const DATE_RANGE_FILTERS_OPTIONS = Object.values(DATE_RANGE_FILTERS);
