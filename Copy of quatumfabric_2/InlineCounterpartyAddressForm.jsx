import React, { useEffect } from "react";
import { Field } from "redux-form";
import { COUNTRY_CODES } from "../../../constants";
import { required } from "../../../../common/ui-components/validations";
import ReduxInputField from "../../../../common/deprecated_redux/ReduxInputField";
import { SelectField } from "../../../../common/ui-components";

function AddressForm({
  fieldName,
  address,
  addressName,
  shouldValidate,
  setConfirmDisabled,
  errors,
}) {
  useEffect(() => {
    setConfirmDisabled(!!errors?.account?.party_address);
  }, [setConfirmDisabled, errors]);

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex justify-between">
        <p className="pt-2 text-sm">Address Line 1</p>
        <Field
          name={`${fieldName}.${addressName}.line1`}
          type="text"
          component={ReduxInputField}
          className="w-80"
          validate={shouldValidate ? [required] : []}
        />
      </div>
      <div className="flex justify-between">
        <p className="pt-2 text-sm">Address Line 2</p>
        <Field
          name={`${fieldName}.${addressName}.line2`}
          type="text"
          className="w-80"
          component={ReduxInputField}
        />
      </div>
      <div className="flex justify-between">
        <p className="pt-2 text-sm">City</p>
        <Field
          name={`${fieldName}.${addressName}.locality`}
          type="text"
          component={ReduxInputField}
          className="w-80"
          validate={shouldValidate ? [required] : []}
        />
      </div>
      <div className="flex justify-between">
        <p className="pt-2 text-sm">State</p>
        <Field
          name={`${fieldName}.${addressName}.region`}
          type="text"
          component={ReduxInputField}
          className="w-80"
          validate={shouldValidate ? [required] : []}
        />
      </div>

      <div className="flex justify-between">
        <p className="pt-2 text-sm">Postal Code</p>
        <Field
          name={`${fieldName}.${addressName}.postal_code`}
          type="text"
          component={ReduxInputField}
          className="w-80"
          validate={shouldValidate ? [required] : []}
        />
      </div>
      <div className="flex justify-between">
        <p className="pt-2 text-sm">Country</p>
        <Field
          required
          name={`${fieldName}.${addressName}.country`}
          type="text"
          component={SelectField}
          classes="w-80"
          options={COUNTRY_CODES}
          selectValue={address ? address.country : undefined}
          validate={shouldValidate ? [required] : []}
        />
      </div>
    </div>
  );
}

AddressForm.defaultProps = {
  address: {},
};

export default AddressForm;
