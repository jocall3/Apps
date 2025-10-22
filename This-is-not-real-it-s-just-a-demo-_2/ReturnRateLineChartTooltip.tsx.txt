import React from "react";
import { TooltipProps } from "recharts";
import moment from "moment-timezone";
import { cn } from "~/common/utilities/cn";
import { Icon } from "../../common/ui-components";
import { ReturnRateEntityEnum } from "../../generated/dashboard/graphqlSchema";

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

/**
 * Interface to denote a type of return defined by NACHA
 *
 * @param entity Entity that the return rate compliance/calculation belongs to
 * @param value Value to compare in components such as a select field
 * @param label Name of the type for user interface
 * @param description NACHA description of the return rate type
 * @param threshold NACHA recommended return rate limit denoted as as percentage (expected as a decimal between 0 and 1)
 * @param rateKey Key for the corresponding return rate in the data provided
 * @param countKey Key for the corresponding return counts in the data provided
 */
interface ReturnRateOption {
  entity: ReturnRateEntityEnum;
  value: string;
  label: string;
  description: string;
  threshold?: number;
  rateKey: string;
  countKey: string;
}

function TooltipContent({
  data,
  returnRateOption,
}: {
  data: ReturnRate;
  returnRateOption: ReturnRateOption;
}) {
  const isAboveThreshold =
    returnRateOption.threshold &&
    data[returnRateOption.value] > returnRateOption.threshold;
  return (
    <table>
      <tbody>
        <tr>
          <th className="text-left text-gray-500">Debits Originated</th>
          <td className="pl-6">{data.numDebitsOriginatedRolling60}</td>
        </tr>
        <tr>
          <th className="text-left text-gray-500">Debits Returned</th>
          <td className={`pl-6 ${isAboveThreshold ? "text-red-500" : ""}`}>
            {data[returnRateOption.countKey]}
          </td>
        </tr>
        <tr>
          <th className="text-left text-gray-500">{returnRateOption.label}</th>
          <td className={cn("pl-6", isAboveThreshold && "text-red-500")}>
            {`${data[returnRateOption.rateKey] as number} %`}
          </td>
        </tr>
        <tr>
          <th className="text-left text-gray-500">Date</th>
          <td className="pl-6">{moment(data.date).format("MMM D, YYYY")}</td>
        </tr>
      </tbody>
    </table>
  );
}

interface ReturnRateLineChartTooltipProps extends TooltipProps {
  returnRateOption: ReturnRateOption;
}

function ReturnRateLineChartTooltip({
  payload,
  returnRateOption,
}: ReturnRateLineChartTooltipProps) {
  return payload && payload.length !== 0 ? (
    <div className="bg-white p-4 drop-shadow-md">
      <TooltipContent
        data={payload[0].payload as ReturnRate}
        returnRateOption={returnRateOption}
      />
      <div className="mt-4 flex rounded-md border-yellow-300 bg-yellow-50 p-2 px-6">
        <Icon
          iconName="error"
          className="mr-2 text-yellow-300"
          color="currentColor"
        />
        {returnRateOption.threshold ? (
          <>
            <span>{`Recommended ${returnRateOption.label} is below`}</span>
            <span className="pl-1 font-medium">{`${returnRateOption.threshold}%`}</span>
          </>
        ) : (
          <span>There is no threshold for this return rate</span>
        )}
      </div>
    </div>
  ) : null;
}

export default ReturnRateLineChartTooltip;
