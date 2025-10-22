import { parse } from "../../common/utilities/queryString";

export default function isNewAppNav(queryParams?: ReturnType<typeof parse>) {
  return Object.keys(queryParams ?? parse(window.location.search))
    .map((param) => param.toLowerCase())
    .some((param) => param === "newnav");
}
