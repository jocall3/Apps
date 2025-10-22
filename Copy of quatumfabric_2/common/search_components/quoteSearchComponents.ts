import { dateSearchMapper } from "~/app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";

/**
 * Mapping function to convert query string (in new format) to graphql arguments
 */
export function mapQuoteQueryToVariables(query: Record<string, unknown>) {
  return {
    ...query,
    effectiveAt: query.effectiveAt
      ? dateSearchMapper(query.effectiveAt as DateRangeFormValues)
      : undefined,
  };
}
