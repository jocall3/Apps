import React from "react";
import { reduxForm, Field } from "redux-form";
import { required } from "../../../../common/ui-components/validations";
import ReduxInputField from "../../../../common/deprecated_redux/ReduxInputField";
import { Button, Icon } from "../../../../common/ui-components";

function InlineCounterpartyMetadataForm({ fields, field, index }) {
  return (
    <div className="flex w-full flex-row items-start space-x-4 pt-2">
      <div className="w-1/2">
        <Field
          name={`${field}.key`}
          type="text"
          component={ReduxInputField}
          validate={[required]}
          required
        />
      </div>
      <div className="w-1/2">
        <Field
          name={`${field}.value`}
          type="text"
          component={ReduxInputField}
          validate={[required]}
          required
        />
      </div>
      <Button onClick={() => fields.remove(index)}>
        <Icon
          iconName="clear"
          size="xs"
          color="currentColor"
          className="text-gray-300"
        />
      </Button>
    </div>
  );
}

export default reduxForm({
  form: "counterparty",
  destroyOnUnmount: false,
  keepValues: true,
})(InlineCounterpartyMetadataForm);
