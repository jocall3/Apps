import moment from "moment-timezone";
import { parse } from "../../common/utilities/queryString";

export function parsedEffectiveAt(userTimezone: string) {
  const parsedQueryString: { effective_at?: { lte?: string } } = parse(
    window.location.search,
  );
  const effectiveAt = parsedQueryString?.effective_at?.lte;

  if (typeof effectiveAt !== "string") {
    return moment.tz(userTimezone).endOf("day").toDate();
  }

  return moment(effectiveAt).toDate();
}
