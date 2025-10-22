import { MetadataValue } from "../../constants/virtual_account_form";

/**
 * Change from format
 * [{key: 'key1', value: 'value1'},{key: 'key2', value: 'value2'}]
 * to format
 * {key1: 'value1', key2: 'value2'}
 */
export const formatMetadata = (metadata: Array<MetadataValue>) => {
  if (!metadata) return {};
  const formattedMetadata: Record<string, string> = {};

  metadata.forEach((pair: { key: string; value: string }) => {
    formattedMetadata[pair.key] = pair.value;
  });

  return formattedMetadata;
};
