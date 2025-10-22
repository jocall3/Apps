import { ReturnRateEntityEnum } from "~/generated/dashboard/graphqlSchema";

export interface ReturnRateOption {
  entity: ReturnRateEntityEnum;
  value: string;
  label: string;
  footerName: string;
  description: string;
  threshold?: number;
  rateKey: string;
  countKey: string;
}

export interface ReturnRate {
  date: string;
  numDebitsOriginatedRolling60: number;
  numDebitsReturnedRolling60: number;
  overallReturnRate: number;
  numUnauthorizedDebitsRolling60: number;
  numAdministrativeReturnsRolling60: number;
  administrativeReturnRate: number;
  unauthorizedReturnRate: number;
}

export const DEFAULT_RETURN_RATE_OPTIONS = [
  {
    label: "NACHA Compliance",
    options: [
      {
        entity: ReturnRateEntityEnum.Nacha,
        value: "overallNACHAReturnRate",
        label: "Total",
        footerName: "Overall Return Rate",
        description: "Includes all return reason codes for ACH payments",
        threshold: 15,
        rateKey: "overallReturnRate",
        countKey: "numDebitsReturnedRolling60",
      },
      {
        entity: ReturnRateEntityEnum.Nacha,
        value: "unauthorizedReturnRate",
        label: "URR",
        footerName: "Unauthorized Return Rate",
        description:
          "Unauthorized Return Reason Codes include R05, R07, R10, R29 and R51 for ACH payments",
        threshold: 0.5,
        rateKey: "unauthorizedReturnRate",
        countKey: "numUnauthorizedDebitsRolling60",
      },
      {
        entity: ReturnRateEntityEnum.Nacha,
        value: "administrativeReturnRate",
        label: "ARR",
        footerName: "Administrative Return Rate",
        description:
          "Administrative Return Reason Codes include R02, R03 and R04 for ACH payments",
        threshold: 3,
        rateKey: "administrativeReturnRate",
        countKey: "numAdministrativeReturnsRolling60",
      },
    ],
  },
  {
    label: "Modern Treasury",
    options: [
      {
        entity: ReturnRateEntityEnum.ModernTreasury,
        value: "overallModernTreasuryReturnRate",
        label: "ORR",
        footerName: "Overall Return Rate",
        description:
          "Includes all return reason codes for all payments (ACH, Wire, RTP, etc.)",
        rateKey: "overallReturnRate",
        countKey: "numDebitsReturnedRolling60",
      },
    ],
  },
];
