import React from "react";
import ReactTooltip from "react-tooltip";
import {
  getIn,
  Field,
  Form,
  Formik,
  FormikErrors,
  FormikTouched,
} from "formik";
import * as Yup from "yup";
import useLedgersProductActive from "~/common/utilities/useLedgersProductActive";
import { VIRTUAL_ACCOUNT_EVENTS } from "../../../common/constants/analytics";
import { Label, ConfirmModal, Tooltip } from "../../../common/ui-components";
import trackEvent from "../../../common/utilities/trackEvent";
import {
  FormikErrorMessage,
  FormikSelectField,
  FormikInputField,
  FormikLedgerAsyncSelect,
  FormikLedgerAccountAsyncSelect,
} from "../../../common/formik";
import {
  useVirtualAccountFormQuery,
  useCreateVirtualAccountMutation,
} from "../../../generated/dashboard/graphqlSchema";
import FormikKeyValueInput, {
  FieldTypeEnum,
} from "../../../common/formik/FormikKeyValueInput";
import { FormValues } from "../../constants/virtual_account_form";
import { VIRTUAL_ACCOUNT } from "../../../generated/dashboard/types/resources";
import { formatMetadata } from "./virtualAccountUtils";
import { useDispatchContext } from "../../MessageProvider";

const fieldInvalid = (
  errors: FormikErrors<FormValues>,
  touched: FormikTouched<FormValues>,
  fieldName: string,
) => (getIn(errors, fieldName) && getIn(touched, fieldName)) as boolean;

interface CreateVirtualAccountFormProps {
  selectedLedgerId: string;
}

function CreateVirtualAccountForm({
  selectedLedgerId,
}: CreateVirtualAccountFormProps) {
  const { data, loading, error } = useVirtualAccountFormQuery({
    variables: { virtualAccountsEnabledOnly: true },
  });

  const internalAccountsOptions =
    loading || !data || error
      ? []
      : data.internalAccountsUnpaginated.map((account) => ({
          value: account.id,
          label: account.longName,
        }));

  const counterpartiesOptions =
    loading || !data || error
      ? []
      : data.counterparties.edges.map(({ node }) => ({
          ...node,
          value: node.id,
          label: node.name,
        }));

  const { ledgersProductActive } = useLedgersProductActive();

  return (
    <Form>
      <div className="mb-3 mt-3">
        <div className="flex flex-row justify-between pb-3">
          <Label id="name" className="text-sm font-normal text-gray-800">
            Name
          </Label>
        </div>
        <Field
          id="name"
          name="name"
          placeholder="Enter account name"
          component={FormikInputField}
        />
        <FormikErrorMessage name="name" />
      </div>
      <div className="mt-3">
        <div className="pb-2">
          <Label
            id="internalAccount"
            className="text-sm font-normal text-gray-800"
          >
            Internal account
          </Label>
        </div>
        <Field
          id="internalAccount"
          name="internalAccount"
          component={FormikSelectField}
          options={internalAccountsOptions}
          placeholder="Select an account"
        />
        <FormikErrorMessage name="internalAccount" />
      </div>
      <div className="mt-3">
        <div className="flex flex-row items-center justify-between pb-2">
          <Label
            id="counterparty"
            className="text-sm font-normal text-gray-800"
          >
            Counterparty
          </Label>
          <span className="pl-2 text-xs font-normal text-text-muted">
            Optional
          </span>
        </div>
        <Field
          name="counterparty"
          component={FormikSelectField}
          options={counterpartiesOptions}
          placeholder="Select a counterparty"
        />
      </div>
      <div className="mb-3 mt-3">
        <div className="flex flex-row items-center justify-between pb-2">
          <Label id="description" className="text-sm font-normal text-gray-800">
            Description
          </Label>
          <span className="pl-2 text-xs font-normal text-text-muted">
            Optional
          </span>
        </div>
        <Field
          id="description"
          name="description"
          placeholder="Description of account"
          component={FormikInputField}
        />
        <FormikErrorMessage name="description" />
      </div>
      {ledgersProductActive && (
        <div>
          <div className="mt-3">
            <div className="flex flex-row items-center pb-2">
              <Label id="ledger" className="text-sm font-normal text-gray-800">
                Ledger
              </Label>
              <span className="pl-2 text-xs font-normal text-text-muted">
                Optional
              </span>
              <Tooltip
                data-tip="Select a ledger to set the credit/debit ledger accounts from."
                className="ml-1 cursor-pointer"
              />
              <ReactTooltip
                data-place="top"
                data-type="dark"
                data-effect="float"
                data-html
              />
            </div>
            <FormikLedgerAsyncSelect />
            <FormikErrorMessage name="ledger" />
          </div>
          {selectedLedgerId && (
            <div className="mt-4">
              <div className="flex flex-row items-center justify-between pb-2">
                <Label className="text-sm font-normal text-gray-800">
                  Credit ledger account
                </Label>
                <span className="pl-2 text-xs font-normal text-text-muted">
                  Optional
                </span>
              </div>
              <FormikLedgerAccountAsyncSelect
                name="creditLedgerAccount"
                ledgerId={selectedLedgerId}
              />
            </div>
          )}
          {selectedLedgerId && (
            <div className="mt-4">
              <div className="flex flex-row items-center justify-between pb-2">
                <Label className="text-sm font-normal text-gray-800">
                  Debit ledger account
                </Label>
                <span className="pl-2 text-xs font-normal text-text-muted">
                  Optional
                </span>
              </div>
              <FormikLedgerAccountAsyncSelect
                name="debitLedgerAccount"
                ledgerId={selectedLedgerId}
              />
            </div>
          )}
        </div>
      )}
      <div className="mt-3">
        <FormikKeyValueInput
          fieldType={FieldTypeEnum.Metadata}
          fieldInvalid={fieldInvalid}
          resource={VIRTUAL_ACCOUNT}
        />
      </div>
    </Form>
  );
}

interface CreateVirtualAccountModalProps {
  setIsOpen: (isOpen: boolean) => void;
}

export default function CreateVirtualAccountModal({
  setIsOpen,
}: CreateVirtualAccountModalProps) {
  const [createVirtualAccount] = useCreateVirtualAccountMutation();
  const { dispatchError } = useDispatchContext();
  const createVirtualAccountText = "Create a virtual account";

  const handleSubmit = async (values: FormValues) => {
    const formattedMetadata: Record<string, string> = formatMetadata(
      values.metadata || [],
    );
    const {
      ledger,
      creditLedgerAccount,
      debitLedgerAccount,
      ...remainingValues
    } = values;

    const mutationInput = {
      ...remainingValues,
      creditLedgerAccount: creditLedgerAccount?.value,
      debitLedgerAccount: debitLedgerAccount?.value,
      metadata: JSON.stringify(formattedMetadata),
    };

    const result = await createVirtualAccount({
      variables: {
        input: {
          input: mutationInput,
        },
      },
    });

    trackEvent(
      null,
      VIRTUAL_ACCOUNT_EVENTS.CREATE_VIRTUAL_ACCOUNT_FORM_SUBMITTED,
    );

    if (result?.data?.createVirtualAccount) {
      const { virtualAccount, errors } = result.data.createVirtualAccount;

      setIsOpen(false);
      if (virtualAccount) {
        window.location.href = `/virtual_accounts/${virtualAccount.id}`;
      }
      if (errors) {
        dispatchError(errors[0]);
      }
    }
  };

  const getInitialFormValues = (): FormValues => ({
    name: "",
    internalAccount: "",
    counterparty: null,
    description: "",
    metadata: [],
  });

  const validate = Yup.object({
    name: Yup.string().required("Required"),
    internalAccount: Yup.string().required("Required"),
  });

  return (
    <Formik
      initialValues={getInitialFormValues()}
      onSubmit={handleSubmit}
      validationSchema={validate}
      validateOnMount
    >
      {(form) => (
        <ConfirmModal
          title={createVirtualAccountText}
          isOpen
          cancelText="Cancel"
          setIsOpen={() => {
            setIsOpen(false);
          }}
          confirmText={
            form.isSubmitting ? "Submitting..." : createVirtualAccountText
          }
          confirmType="confirm"
          confirmDisabled={form.isSubmitting || !form.isValid}
          onConfirm={() => {
            form.handleSubmit();
          }}
        >
          {`Please enter the required details in order to proceed with creating a virtual account. `}
          <a href="https://www.moderntreasury.com/products/virtual-accounts">
            Learn more
          </a>{" "}
          about virtual accounts.
          <CreateVirtualAccountForm
            selectedLedgerId={form.values.ledger?.value || ""}
          />
        </ConfirmModal>
      )}
    </Formik>
  );
}
