import React, { useState } from "react";
import { usePublishableKeysDemoSelectQuery } from "../../generated/dashboard/graphqlSchema";
import { AsyncSelectField } from "../../common/ui-components";
import { SelectValue } from "../../common/ui-components/AsyncSelectField/AsyncSelectField";

interface PublishableKeySelectFieldProps {
  selectValue: string;
  onChange: (value: SelectValue | null) => void;
  disabled: boolean;
}

function PublishableKeySelectField({
  selectValue,
  onChange,
  disabled = false,
}: PublishableKeySelectFieldProps) {
  const [options, setOptions] = useState<SelectValue[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  const { refetch } = usePublishableKeysDemoSelectQuery({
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
          .then(({ data }) => {
            const publishableKeyOptions = data.publishableKeys.edges.map(
              (e) => ({
                label: `${e.node.name} · ${e.node.prettyDomainAllowlist}`,
                value: e.node.key,
              }),
            );
            setOptions(publishableKeyOptions);
            setIsDataLoaded(true);
            resolve({
              options: publishableKeyOptions,
            });
          })
          .catch((e) => reject(e));
      }
    });
  return (
    <AsyncSelectField
      className="w-full"
      id="publishableKey"
      name="publishableKeySelect"
      loadOptions={loadOptions}
      selectValue={
        selectValue
          ? {
              value: selectValue,
              label: selectValue,
            }
          : undefined
      }
      handleChange={(option: SelectValue) => onChange(option)}
      noOptionsMessage={(val) =>
        val.inputValue === "" ? "Type to see options" : "No options"
      }
      disabled={disabled}
    />
  );
}

export default PublishableKeySelectField;
