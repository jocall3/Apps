import React, { useState, useEffect } from "react";
import isNil from "lodash/isNil";

import { FormAction } from "redux-form";
import AddressForm from "./AddressForm";
import { Button, Icon } from "../../common/ui-components";

interface ToggleableAddressFormProps {
  formName: string;
  fieldName: string;
  isDisabled?: boolean;
  address: Record<string, unknown>;
  addressName: string;
  reduxChange(
    form: string,
    field: string,
    value: unknown,
    touch?: boolean,
    persistentSubmitErrors?: boolean,
  ): FormAction;
}

function ToggleableAddressForm({
  formName,
  fieldName,
  isDisabled,
  address,
  addressName,
  reduxChange,
}: ToggleableAddressFormProps) {
  const [showAddressForm, setShowAddressForm] = useState(false);
  useEffect(() => {
    if (!isNil(address) && !isNil(address.id)) {
      setShowAddressForm(true);
    }
  }, [address]);

  if (!showAddressForm) {
    return (
      <div className="mt-3">
        <Button onClick={() => setShowAddressForm(true)}>
          <Icon iconName="add" />
          Add Address
        </Button>
      </div>
    );
  }
  return (
    <div>
      <AddressForm
        fieldName={fieldName}
        isDisabled={isDisabled}
        address={address}
        addressName={addressName}
      />
      <div className="mt-3">
        <Button
          onClick={() => {
            reduxChange(
              formName,
              `${fieldName}.${addressName}`,
              null,
              false,
              false,
            );
            setShowAddressForm(false);
          }}
        >
          <Icon
            iconName="clear"
            size="xs"
            color="currentColor"
            className="text-gray-300"
          />
          Remove Address
        </Button>
      </div>
    </div>
  );
}

export default ToggleableAddressForm;
