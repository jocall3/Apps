import { AccountACHSettingFormValues } from "./FormValues";

export function formatAccountACHSettingFormValuesForMutation(
  formValues: AccountACHSettingFormValues,
) {
  return {
    ...formValues,
    direction: formValues.direction || null,
    connectionEndpointLabel: formValues.connectionEndpointLabel || null,
  };
}
