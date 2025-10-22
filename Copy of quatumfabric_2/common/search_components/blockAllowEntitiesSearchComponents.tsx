import {
  BlockAllowEntityActionsEnum,
  BlockAllowEntityTypesEnum,
} from "../../generated/dashboard/graphqlSchema";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

export type FilterElements = {
  type?: BlockAllowEntityTypesEnum;
  value?: string;
};

export type CreateBlockAllowEntityParameters = {
  type: BlockAllowEntityTypesEnum;
  value: string;
  action: BlockAllowEntityActionsEnum;
  expiry: string;
};

export type BlockAllowEntityDataMap = {
  type: string;
  value: string;
  expiry: string;
  // @nishapant: this field renders a <Button> element with nested
  // HTML elements which doesn't have a proper type in TS
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  block_allow_entity_link: any;
};

export type QueryType = {
  action: BlockAllowEntityActionsEnum;
  nextCursor?: number;
  limit: number;
  type?: BlockAllowEntityTypesEnum;
  value?: string;
};

export const BLOCK_LIST_ENTITY_OPTIONS = [
  { value: BlockAllowEntityTypesEnum.DeviceId, label: "Device ID" },
  { value: BlockAllowEntityTypesEnum.Email, label: "Email" },
  { value: BlockAllowEntityTypesEnum.Ip, label: "IP" },
  { value: BlockAllowEntityTypesEnum.Phone, label: "Phone" },
  { value: BlockAllowEntityTypesEnum.TaxId, label: "Tax ID" },
  { value: BlockAllowEntityTypesEnum.UserId, label: "Counterparty ID" },
  { value: BlockAllowEntityTypesEnum.BankAccount, label: "Bank Account" },
];

export const ALLOW_LIST_ENTITY_OPTIONS = [
  { value: BlockAllowEntityTypesEnum.DeviceId, label: "Device ID" },
  { value: BlockAllowEntityTypesEnum.Email, label: "Email" },
  { value: BlockAllowEntityTypesEnum.Ip, label: "IP" },
  { value: BlockAllowEntityTypesEnum.Phone, label: "Phone" },
  { value: BlockAllowEntityTypesEnum.UserId, label: "Counterparty ID" },
  { value: BlockAllowEntityTypesEnum.BankAccount, label: "Bank Account" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "value",
    component: TextSearch,
    label: "Value",
    placeholder: "Search By Value",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "type",
    component: ChoiceSearch,
    label: "Type",
    options: BLOCK_LIST_ENTITY_OPTIONS,
  },
];

export function getBlockAllowEntitiesSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
