import React, { useState, useEffect } from "react";
import { compose } from "redux";
import {
  reduxForm,
  Field,
  FieldArray,
  arrayPush,
  formValueSelector,
  getFormSyncErrors,
} from "redux-form";
import { connect } from "react-redux";
import { required, email } from "../../../../common/ui-components/validations";
import MetadataForm from "./InlineCounterpartyMetadataForm";
import DocumentUploadContainer from "../../DocumentUploadContainer";
import ReduxCheckbox from "../../../../common/deprecated_redux/ReduxCheckbox";
import ReduxInputField from "../../../../common/deprecated_redux/ReduxInputField";
import { Button, Clickable, Icon } from "../../../../common/ui-components";
import {
  COUNTERPARTY,
  RESOURCES,
} from "../../../../generated/dashboard/types/resources";

function bankAccountDisplayName(account) {
  let displayName = "";
  displayName += account.name || account.party_name;

  if (account.account_number) {
    displayName += ` • ${account.account_number?.slice(-4)}`;
  }

  return displayName;
}

function CounterpartyDetailsForm(props) {
  const {
    addAccount,
    dispatch,
    setConfirmDisabled,
    account,
    errors,
    onPendingDocumentChange,
  } = props;
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);

  useEffect(() => {
    setConfirmDisabled(Object.keys(errors).length !== 0);
  }, [setConfirmDisabled, errors]);

  return (
    <div className="form-section mt-2 text-sm">
      <div className="mb-4 flex flex-row justify-between">
        <p className="mt-1">Counterparty Name</p>
        <div className="w-72">
          <Field
            name="name"
            type="text"
            component={ReduxInputField}
            validate={[required]}
            required
          />
        </div>
      </div>
      <div className="mb-4 flex flex-row justify-between">
        <p className="mt-1">Counterparty Email</p>
        <div className="w-72">
          <Field
            name="email"
            type="text"
            component={ReduxInputField}
            validate={[email]}
            helpText="This field is optional. If you'd like us to onboard the counterparty for you, we'll need their email."
          />
        </div>
      </div>
      <div className="mb-7 flex flex-row items-center justify-between">
        <p>Email Counterparty When Paid</p>
        {/* Specify the height of the checkbox to match the height of the Text fields ^ to make them all line up */}
        <div className="flex h-8 w-72 items-center">
          <Field name="send_remittance_advice" component={ReduxCheckbox} />
        </div>
      </div>
      <div className="mb-6 border-t border-gray-100" />
      <div className="mb-6 flex flex-row items-center justify-between">
        <p className="font-medium">Bank Accounts</p>
        <Button buttonType="text" onClick={() => addAccount()}>
          {account.party_name ? (
            <>
              <p>{bankAccountDisplayName(account)}</p>
              <Icon iconName="edit" />
            </>
          ) : (
            <>
              <Icon iconName="add" />
              <p>Add Account</p>
            </>
          )}
        </Button>
      </div>
      <div className="mb-6 flex flex-row items-center justify-between">
        <p className="font-medium">Metadata</p>
        <Button
          buttonType="text"
          onClick={() =>
            dispatch(arrayPush("counterparty", "receiving_entity_metadata", {}))
          }
        >
          <Icon iconName="add" />
          <p>Add Metadata Pair</p>
        </Button>
      </div>
      <FieldArray
        name="receiving_entity_metadata"
        isPrimaryForm={false}
        resource={RESOURCES[COUNTERPARTY].redux_field}
        component={MetadataForm}
      />
      <div className="flex flex-row items-center justify-between">
        <p className="font-medium">Documents</p>
        {showDocumentUpload ? (
          <Clickable onClick={() => setShowDocumentUpload(false)}>
            <div>
              <Icon
                iconName="clear"
                color="currentColor"
                className="text-gray-800"
              />
            </div>
          </Clickable>
        ) : (
          <Button buttonType="text" onClick={() => setShowDocumentUpload(true)}>
            <Icon iconName="add" />
            <p>Add Documents</p>
          </Button>
        )}
      </div>
      {showDocumentUpload ? (
        <DocumentUploadContainer
          skipInitialFetch
          enableSave={false}
          documentable_type="Counterparty"
          onPendingDocumentChange={onPendingDocumentChange}
        />
      ) : null}
    </div>
  );
}

const selector = formValueSelector("counterparty");
const mapStateToProps = (state) => ({
  account: selector(state, "account"),
  errors: getFormSyncErrors("counterparty")(state),
});
export default compose(
  connect(mapStateToProps),
  reduxForm({
    form: "counterparty",
    destroyOnUnmount: false,
    keepValues: true,
  }),
)(CounterpartyDetailsForm);
