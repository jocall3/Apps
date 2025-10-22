import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ClipLoader } from "react-spinners";
import { submit, reduxForm, getFormValues, SubmitHandler } from "redux-form";
import CounterpartyAccountFormSection from "./CounterpartyAccountFormSection";
import { Button, ConfirmModal } from "../../common/ui-components";

interface ExternalAccountFormProps {
  setIsUpdatingBankAccounts: (isUpdating: boolean) => void;
  errorMessage?: string;
  name?: string;
}
interface ReduxProps {
  submitting: boolean;
  handleSubmit: SubmitHandler<
    Record<string, unknown>,
    ExternalAccountFormProps,
    string
  >;
}

function ExternalAccountForm({
  setIsUpdatingBankAccounts,
  handleSubmit,
  submitting,
  errorMessage,
  name,
}: ExternalAccountFormProps & ReduxProps) {
  const dispatch = useDispatch();

  const accounts = useSelector((state) => {
    const values: { accounts?: Record<string, unknown> } =
      getFormValues("counterparty")(state);
    if (values) {
      return values.accounts;
    }
    return {};
  });

  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  return (
    <form autoComplete="off" onSubmit={handleSubmit}>
      <div className="form-section">
        <CounterpartyAccountFormSection
          counterpartyName={name}
          accounts={accounts}
          formName="counterparty"
          isEdit
        />
      </div>

      <div className="form-group form-group-submit flex flex-row">
        <Button
          id="save-bank-account-details-btn"
          buttonType="primary"
          onClick={(): void => {
            setShowConfirmModal(true);
          }}
          disabled={submitting}
        >
          Save
        </Button>
        <Button
          className="ml-4"
          onClick={() => setIsUpdatingBankAccounts(false)}
          disabled={submitting}
        >
          Cancel
        </Button>

        {submitting ? (
          <ClipLoader
            // Our usage if ClipLoader does not match the current types
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            loaderStyle={{ verticalAlign: "middle", marginLeft: "1rem" }}
          />
        ) : undefined}
        {errorMessage && <span className="error-message">{errorMessage}</span>}
      </div>
      <ConfirmModal
        isOpen={showConfirmModal}
        setIsOpen={setShowConfirmModal}
        title="Confirm Save"
        onConfirm={() => {
          dispatch(submit("counterparty"));
        }}
        confirmText="Save"
        confirmDisabled={submitting}
        cancelDisabled={submitting}
      >
        <div>
          Please confirm that you would like to save any changes to these bank
          accounts. Updates will not be reflected on any active Payment Orders.
          Any changes to approved Bank Accounts may require reapproval subject
          to existing approval rules on External Accounts.
        </div>
      </ConfirmModal>
    </form>
  );
}

export default reduxForm<Record<string, unknown>, ExternalAccountFormProps>({
  form: "counterparty",
})(ExternalAccountForm);
