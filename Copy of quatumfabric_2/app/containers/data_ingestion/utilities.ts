import colors from "~/common/styles/colors";
import { SELECT_FIELD_DEFAULT_STYLES } from "~/common/ui-components";

export enum DataIngestionStepsEnum {
  Upload,
  MapColumns,
  MapRemainingColumns,
}

export const selectStyles = (aiMatch?: boolean) => ({
  ...SELECT_FIELD_DEFAULT_STYLES.option,
  control: (provided): unknown => ({
    ...provided,
    borderColor: aiMatch ? colors.purple[300] : "",
    "&:hover": {
      borderColor: aiMatch ? colors.purple[200] : "",
    },
  }),
});
