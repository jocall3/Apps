import React from "react";
import useGetMetadataKeys from "../../common/utilities/useGetMetadataKeys";
import {
  RESOURCES,
  ResourcesEnum,
} from "../../generated/dashboard/types/resources";
import KeyValueInput from "./KeyValueInput";

export type LegacyMetadata = Array<{ key: string; value: string }>;

/* Converts the array returned from `metadata_keys_and_values` to a simple hash */
export const formatLegacyMetadata = (metadata: Record<string, string>) =>
  Object.keys(metadata).reduce<Array<{ key: string; value: string }>>(
    (acc, key) => {
      acc.push({
        key,
        value: metadata[key],
      });
      return acc;
    },
    [],
  );

/* Converts a simple hash to an array compatible with `metadata_keys_and_values` */
export const parseLegacyMetadata = (metadata: LegacyMetadata | null) =>
  metadata
    ? metadata.reduce(
        (acc, value) => ({ ...acc, [value.key]: value.value }),
        {},
      )
    : [];

interface Props {
  /** When true, allows users to submit an empty metadata form */
  allowNoEntries?: boolean;
  /** When true, both keys and values must be non empty for the pair to be added as form data */
  completedValuesAndKeys?: boolean;
  /** When true, the component is disabled */
  disabled?: boolean;
  /** When true, hides the 'Metadata' Label */
  hideLabel?: boolean;
  /** Initial k,v pairs to display */
  initialValues?: Record<string, string>;
  /** Uses inline icon for adding new metadata fields rather than default button */
  inlineAddButton?: boolean;
  /** When true, the key and value input fields appear on different rows */
  multiLines?: boolean;
  /** When true, an empty k,v pair appears underneath the k,v pairs from initial values */
  noInitialEmptyEntry?: boolean;
  /** Function that fires when user types a character. */
  onChange: (metadata: Record<string, string>) => void;
  /** Underlying backend model used to fetch existing metadata keys from */
  resource: ResourcesEnum;
  /** When true, the metadata key/value pair will always be removed when x is pressed.
   * Otherwise, the pair is only removed if the key is not in the initial values
   */
  alwaysDeleteOnRemove?: boolean;
}

const SUGGESTION_LIST_SIZE = 10;

function MetadataInput({
  allowNoEntries = true,
  completedValuesAndKeys = true,
  disabled,
  hideLabel,
  initialValues = {},
  inlineAddButton = false,
  multiLines = false,
  noInitialEmptyEntry = false,
  alwaysDeleteOnRemove = false,
  onChange,
  resource,
}: Props) {
  const [metadataKeys, getMetadataKeys] = useGetMetadataKeys();

  const onKeyChange = (key: string) => {
    void getMetadataKeys({
      variables: {
        first: SUGGESTION_LIST_SIZE,
        key,
        resource: RESOURCES[resource].model,
      },
    });
  };

  return (
    <KeyValueInput
      label="Metadata"
      allowNoEntries={allowNoEntries}
      onChange={onChange}
      suggestions={metadataKeys}
      onKeyChange={onKeyChange}
      completedValuesAndKeys={completedValuesAndKeys}
      disabled={disabled}
      hideLabel={hideLabel}
      initialValues={initialValues}
      inlineAddButton={inlineAddButton}
      multiLines={multiLines}
      noInitialEmptyEntry={noInitialEmptyEntry}
      alwaysDeleteOnRemove={alwaysDeleteOnRemove}
    />
  );
}

export default MetadataInput;
