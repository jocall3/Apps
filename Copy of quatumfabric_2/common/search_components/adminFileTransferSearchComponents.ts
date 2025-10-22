import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import {
  FileTransferDirectionEnum,
  VendorIdEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";

export type AdminFileTransferQueryFilter = {
  direction?: FileTransferDirectionEnum;
  vendorId?: VendorIdEnum;
  serviceId?: string;
  filePath?: string;
  batchId?: string;
  transferredDate?: DateRangeFormValues;
  endpointId?: string;
  recordId?: string;
  recordType?: string;
};

const FILE_TRANSFER_DIRECTION_OPTIONS = [
  {
    value: "outbound",
    label: "Outbound",
  },
  {
    value: "inbound",
    label: "Inbound",
  },
];

const RECORD_TYPE_OPTIONS = [
  {
    value: "PaymentOrder",
    label: "Payment Order",
  },
  {
    value: "PaymentOrderAttempt",
    label: "Payment Order Attempt",
  },
  {
    value: "Return",
    label: "Return",
  },
  {
    value: "Transaction",
    label: "Transaction",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "endpointId",
    component: TextSearch,
    label: "Endpoint ID",
  },
  {
    field: "filePath",
    component: TextSearch,
    label: "File path",
    placeholder: "All files",
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: FILE_TRANSFER_DIRECTION_OPTIONS,
  },
  {
    field: "batchId",
    component: TextSearch,
    label: "Batch ID",
    placeholder: "Short or long batch id...",
  },
  {
    key: "transferredDate",
    field: "transferredDate",
    label: "Transferred Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    field: "recordId",
    component: TextSearch,
    label: "Record ID",
  },
  {
    field: "recordType",
    component: ChoiceSearch,
    label: "Record Type",
    options: RECORD_TYPE_OPTIONS,
  },
];

export function getAdminFileTransferSearchComponents(
  uniqueVendors: {
    vendorName: string;
    vendorId: string;
    id: string;
  }[],
  serviceSearch: SearchComponent,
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
  const additionalComponents = [serviceSearch, ...ADDITIONAL_SEARCH_COMPONENTS];

  return formatComponents(defaultComponents, additionalComponents, disabled);
}
