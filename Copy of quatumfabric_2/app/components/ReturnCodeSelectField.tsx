import React, { useState } from "react";
import isNil from "lodash/isNil";
import { useReturnCodesQuery } from "../../generated/dashboard/graphqlSchema";
import { AsyncSelectField } from "../../common/ui-components";
import { SelectValue } from "../../common/ui-components/AsyncSelectField/AsyncSelectField";

interface ReturnCodeSelectFieldProps {
  selectValue: string;
  onChange: (value: string | null) => void;
  label: string;
  disabled: boolean;
}

function ReturnCodeSelectField({
  selectValue,
  onChange,
  label = "Code",
  disabled = false,
}: ReturnCodeSelectFieldProps) {
  const [options, setOptions] = useState<SelectValue[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  const { refetch } = useReturnCodesQuery({
    skip: true,
  });

  const loadOptions = (input: string) =>
    new Promise((resolve, reject) => {
      if (isDataLoaded) {
        const filteredOptions = options.filter((option) =>
          option.label.includes(input.toUpperCase()),
        );
        resolve({ options: filteredOptions });
      } else {
        refetch()
          .then(({ data: returnCodesData }) => {
            const returnCodeOptions = returnCodesData.returnCodes.all.map(
              (code) => ({
                value: code,
                label: code.toUpperCase(),
              }),
            );
            setOptions(returnCodeOptions);
            setIsDataLoaded(true);
            resolve({
              options: returnCodeOptions,
            });
          })
          .catch((e) => reject(e));
      }
    });

  return (
    <AsyncSelectField
      isClearable
      defaultOptions={!isNil(selectValue)}
      loadOptions={loadOptions}
      handleChange={(option: SelectValue) =>
        onChange(option && (option.value as string))
      }
      selectValue={
        selectValue
          ? {
              value: selectValue,
              label: selectValue,
            }
          : undefined
      }
      noOptionsMessage={(val) =>
        val.inputValue === "" ? "Type to see options" : "No options"
      }
      label={label}
      name={label}
      disabled={disabled}
    />
  );
}

export default ReturnCodeSelectField;
