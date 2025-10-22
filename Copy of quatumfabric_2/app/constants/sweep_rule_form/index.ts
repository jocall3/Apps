import { FormikProps } from "formik";
import { PaymentTypeEnum } from "../../../generated/dashboard/graphqlSchema";

export enum SweepRuleDirection {
  DRAW_DOWN = "draw_down",
  TOP_UP = "top_up",
  BOTH = "draw_down_and_top_up",
}

export interface FormValues {
  id?: string;
  originatingAccount: string;
  originatingAccountType: string;
  receivingAccount: string;
  receivingAccountId?: string;
  receivingAccountType: string;
  description: string;
  enabled?: boolean;
  paymentType?: PaymentTypeEnum;
  priority?: string;
  fundingDirection: SweepRuleDirection[];
  targetBalance: number;
  minSweepAmount?: number;
  maxSweepAmount?: number;
  scheduledHour: number;
  scheduledMinutes: number;
  schedule: {
    endDate?: string;
    every: string;
    interval: number;
    daysOfMonth?: number;
    daysOfWeek?: string[];
    endType?: string;
    cutoff?: string;
  };
}

export interface SweepRuleDirectionFieldProps {
  field: {
    name: string;
    onBlur: () => void;
    onChange: (value: string) => void;
    value: SweepRuleDirection[];
  };
  form: FormikProps<FormValues>;
}
