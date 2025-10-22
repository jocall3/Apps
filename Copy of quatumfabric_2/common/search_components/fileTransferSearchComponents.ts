import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";
import { VendorIdEnum } from "../../generated/dashboard/graphqlSchema";

export type FileTransferQueryFilter = {
  vendorId?: VendorIdEnum;
  batchType?: string;
  filePath?: string;
  transferredDate?: DateRangeFormValues;
};

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "batchType",
    component: ChoiceSearch,
    label: "Batch Type",
    options: [
      { value: "payment_order_batch", label: "Payment Order" },
      { value: "reversal_batch", label: "Reversal" },
      { value: "return_report", label: "Return" },
    ],
  },
  {
    field: "filePath",
    component: TextSearch,
    label: "File path",
    placeholder: "All files",
  },
  {
    key: "transferredDate",
    field: "transferredDate",
    label: "Transferred Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
];

export function getFileTransferSearchComponents(
  uniqueVendors: {
    vendorName: string;
    vendorId: string;
    id: string;
  }[],
  disabled?: boolean,
) {
  const defaultComponents: SearchComponent[] = [
    {
      field: "vendorId",
      component: ChoiceSearch,
      label: "Vendor",
      options: uniqueVendors
        .map((v) => ({
          value: v.vendorId,
          label: v.vendorName,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    },
  ];

  return formatComponents(
    defaultComponents,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
