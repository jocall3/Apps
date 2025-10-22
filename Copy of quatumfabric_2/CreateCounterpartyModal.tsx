import React, { useState } from "react";
import { ConfirmModal, Alert } from "../../../../common/ui-components";
import CreateCounterpartyStepper, { Step } from "./CreateCounterpartyStepper";
import {
  transformCounterparty,
  transformExternalAccount,
} from "../../../actions/counterparties";
import { sanitizeMetadata } from "../../../actions/payment_order";
import { ButtonType } from "../../../../common/ui-components/Button/Button";
import {
  useCreateExternalAccountMutation,
  useUpsertCounterpartyMutation,
} from "../../../../generated/dashboard/graphqlSchema";
import { CreationType } from "./CounterpartyTypeSelect";
import { createDocuments } from "../../../actions/documents";
import trackEvent from "../../../../common/utilities/trackEvent";
import { PAYMENT_ORDER_FORM_EVENTS } from "../../../../common/constants/analytics";

interface CreateCounterpartyModalProps {
  isOpen: boolean;
  handleModalClose: (counterpartyId?: string, name?: string) => void;
}

function CreateCounterpartyModal({
  isOpen,
  handleModalClose,
}: CreateCounterpartyModalProps) {
  const [step, setStepInternal] = useState(Step.SelectType);
  const [title, setTitle] = useState("Create New Counterparty");

  const [creationType, setCreationTypeInternal] = useState<CreationType>();

  const [cancelButton, setCancelButton] = useState<string>();
  const [cancelButtonType, setCancelButtonType] = useState<ButtonType>();
  const [onCancel, setOnCancel] = useState<() => void | null>();
  const [confirmButton, setConfirmButton] = useState<string>();
  const [onConfirm, setOnConfirm] = useState<() => void>();

  const [errorMessage, dispatchError] = useState<string>();

  const [confirmDisabled, setConfirmDisabled] = useState(false);
  const [pendingDocuments, setPendingDocuments] = useState({});

  const [upsertCounterparty] = useUpsertCounterpartyMutation();
  const [createExternalAccount] = useCreateExternalAccountMutation();

  async function handleCreateCounterparty(values) {
    if (creationType === CreationType.Counterparty) {
      // When we refactor over to formik then we'll have types for the values returned by the form.
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const accounts = values.account ? [values.account] : null;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const metadata = values.receiving_entity_metadata
        ? // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          sanitizeMetadata(values.receiving_entity_metadata)
        : null;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const data = {
        ...values,
        accounts,
        ...(metadata && { metadata }),
      };

      const result = await upsertCounterparty({
        variables: { input: { input: transformCounterparty(data) } },
      });

      if (result.data?.upsertCounterparty?.errors.length === 0) {
        // Tech debt: document upload is still done with requestApi instead of GraphQL.
        // When we switch over to formik we can update this to upload the document with GraphQL.
        // Another problem: Since the document upload isn't atomic with the counterparty create, we don't have a
        // great way of displaying the error. This will be fixed when we switch over to formik.
        await createDocuments(
          result.data?.upsertCounterparty?.counterparty?.id,
          "Counterparty",
          pendingDocuments,
        );

        const externalAccounts =
          result.data?.upsertCounterparty?.counterparty?.externalAccounts.edges.map(
            ({ node }) => node,
          ) || [];
        // Only one externalAccount will have been created.
        const externalAccountId = externalAccounts[0]?.id;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        handleModalClose(externalAccountId, data?.name);
      } else {
        dispatchError(result.data?.upsertCounterparty?.errors?.join(", "));
      }
    } else {
      const result = await createExternalAccount({
        variables: {
          input: {
            input: transformExternalAccount(
              (values as Record<string, unknown>).account,
            ) as Record<string, unknown>,
          },
        },
      });

      if (result.data?.createExternalAccount?.errors.length === 0) {
        handleModalClose(
          result.data?.createExternalAccount?.externalAccount?.id,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          values.account?.party_name,
        );
      } else {
        dispatchError(result.data?.createExternalAccount?.errors?.join(", "));
      }
    }

    trackEvent(null, PAYMENT_ORDER_FORM_EVENTS.INLINE_COUNTERPARTY, {
      creationType:
        creationType === CreationType.Counterparty
          ? "counterparty"
          : "external_account",
    });
  }

  return (
    <ConfirmModal
      title={title}
      isOpen={isOpen}
      setIsOpen={() => handleModalClose()}
      cancelText={cancelButton}
      confirmText={confirmButton}
      disableExitFromOutsideClick
      onCancelClick={onCancel}
      cancelButtonType={cancelButtonType}
      onConfirm={() => onConfirm && onConfirm()}
      confirmDisabled={confirmDisabled}
      // We need to disable overflow on the addressDetails and accountDetails page to prevent the dropdown
      // from causing overflow.
      bodyClassName={`max-h-[600px] ${
        step !== Step.AddressDetails && step !== Step.AccountDetails
          ? "overflow-y-auto"
          : ""
      }`}
    >
      {errorMessage && (
        <Alert
          className="mb-6"
          onClear={() => dispatchError("")}
          alertType="danger"
        >
          {errorMessage}
        </Alert>
      )}
      <CreateCounterpartyStepper
        step={step}
        setStepInternal={setStepInternal}
        setTitle={setTitle}
        onSubmit={(values) => handleCreateCounterparty(values)}
        creationType={creationType}
        setCreationTypeInternal={setCreationTypeInternal}
        setCancelButton={setCancelButton}
        setCancelButtonType={setCancelButtonType}
        setOnCancel={setOnCancel}
        setConfirmButton={setConfirmButton}
        setOnConfirm={setOnConfirm}
        setConfirmDisabled={setConfirmDisabled}
        handleModalClose={handleModalClose}
        onPendingDocumentChange={setPendingDocuments}
      />
    </ConfirmModal>
  );
}
export default CreateCounterpartyModal;
