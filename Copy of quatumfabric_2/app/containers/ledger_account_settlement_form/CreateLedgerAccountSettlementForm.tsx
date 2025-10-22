import React from "react";
import ReactTooltip from "react-tooltip";
import { Form, Formik, Field, FieldProps, FormikProps } from "formik";
import moment from "moment-timezone";
import * as Yup from "yup";
import {
  Button,
  ButtonClickEventTypes,
  Label,
  DatePicker as ModernDatePicker,
  Tooltip,
} from "~/common/ui-components";
import trackEvent from "../../../common/utilities/trackEvent";
import { useCreateLedgerAccountSettlementMutation } from "../../../generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../../MessageProvider";
import LedgerObjectMetadata from "../ledger_transaction_form/LedgerObjectMetadata";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";
import { LEDGERS_EVENTS } from "../../../common/constants/analytics";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";
import {
  FormikErrorMessage,
  FormikSelectField,
  FormikInputField,
  FormikLedgerAccountAsyncSelect,
} from "../../../common/formik";
import {
  formatLocalDate,
  parseISOLocalDate,
} from "../../../common/utilities/formatDate";

interface FormValues {
  description: string;
  status: string;
  effectiveAtUpperBound: string;
  settledLedgerAccount?: { label: string; value: string } | null;
  contraLedgerAccount?: { label: string; value: string } | null;
  metadata: string;
}

interface CreateLedgerAccountSettlementFormProps {
  match: {
    params: {
      ledgerId: string;
    };
  };
}

const getInitialFormValues = (): FormValues => ({
  description: "",
  status: "pending",
  effectiveAtUpperBound: moment().format(),
  settledLedgerAccount: null,
  contraLedgerAccount: null,
  metadata: "{}",
});

function CreateLedgerAccountSettlementForm({
  match: {
    params: { ledgerId },
  },
}: CreateLedgerAccountSettlementFormProps) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [createLedgerAccountSettlement] =
    useCreateLedgerAccountSettlementMutation();
  const initialValues = getInitialFormValues();

  const submitForm = async (values: FormValues) => {
    const {
      status,
      description,
      effectiveAtUpperBound,
      settledLedgerAccount,
      contraLedgerAccount,
      metadata,
    } = values;

    trackEvent(null, LEDGERS_EVENTS.CREATE_LEDGER_ACCOUNT_SETTLEMENT_CLICKED);

    const result = await createLedgerAccountSettlement({
      variables: {
        input: {
          status,
          description,
          effectiveAtUpperBound: moment(effectiveAtUpperBound).format(),
          settledLedgerAccountId: settledLedgerAccount?.value || "",
          contraLedgerAccountId: contraLedgerAccount?.value || "",
          metadata,
        },
      },
    });

    if (result?.data?.createLedgerAccountSettlement) {
      const { ledgerAccountSettlement, errors } =
        result.data.createLedgerAccountSettlement;

      if (ledgerAccountSettlement) {
        window.location.href = `/ledger_account_settlements/${ledgerAccountSettlement.id}`;
        dispatchSuccess("Success!");
      } else if (errors?.length > 0) {
        dispatchError(errors.toString());
      }
    }
  };

  const validate = Yup.object({
    status: Yup.string().required("Required"),
    effectiveAtUpperBound: Yup.string().required("Required"),
    contraLedgerAccount: Yup.object().required("Required"),
    settledLedgerAccount: Yup.object().required("Required"),
  });

  /* You cannot create a ledger account settlement with a target status of 'archived' on the backend. */
  const validStatusOptions = [
    { label: "Pending", value: "pending" },
    { label: "Posted", value: "posted" },
  ];

  return (
    <PageHeader hideBreadCrumbs title="Create New Ledger Account Settlement">
      <Formik
        initialValues={initialValues}
        onSubmit={submitForm}
        validateOnMount
        validationSchema={validate}
      >
        {({ handleSubmit, isSubmitting, isValid, setFieldValue }) => (
          <Form>
            <div className="form-create form-create-wide">
              <div className="form-row flex">
                <div className="w-1/3">
                  <div>
                    <Label id="status">Status</Label>
                    <Field
                      id="status"
                      name="status"
                      component={FormikSelectField}
                      options={validStatusOptions}
                    />
                    <FormikErrorMessage name="status" />
                  </div>
                </div>
                <Field>
                  {({
                    field,
                  }: FieldProps<FormValues> & FormikProps<FormValues>) => (
                    <div>
                      <div className="flex items-center">
                        <Label id="effectiveAtUpperBound">
                          Effective Date Upper Bound
                        </Label>
                        <Tooltip
                          className="ml-1"
                          data-for="effectiveAtUpperBound"
                          data-tip="The latest effective date of the ledger entries to be included in this ledger account settlement."
                        />
                        <ReactTooltip
                          id="effectiveAtUpperBound"
                          place="right"
                          data-type="dark"
                          data-effect="float"
                        />
                      </div>
                      <ModernDatePicker
                        name="date"
                        input={{
                          onChange: (value: string | null) => {
                            if (value)
                              void setFieldValue(
                                "effectiveAtUpperBound",
                                value,
                              );
                          },
                          value: field.value.effectiveAtUpperBound,
                        }}
                        label=""
                        placeholder="Select a Date"
                        dateFormatter={formatLocalDate}
                        dateParser={parseISOLocalDate}
                      />
                    </div>
                  )}
                </Field>
              </div>
            </div>

            <div className="w-1/3">
              <Field
                id="description"
                name="description"
                label="Description"
                component={FormikInputField}
              />
            </div>

            <div>
              <div className="w-1/3 pt-3">
                <div className="flex items-center">
                  <Label> Settled Ledger Account </Label>
                  <Tooltip
                    className="ml-1"
                    data-for="settledLedgerAccount"
                    data-tip="The settlement will reduce this account's balance."
                  />
                  <ReactTooltip
                    id="settledLedgerAccount"
                    multiline
                    place="right"
                    data-type="dark"
                    data-effect="float"
                  />
                </div>
                <FormikLedgerAccountAsyncSelect
                  name="settledLedgerAccount"
                  ledgerId={ledgerId}
                />
              </div>
            </div>

            <div className="w-1/3 pt-3">
              <div className="flex items-center">
                <Label className="text-sm font-normal text-gray-800">
                  Contra Ledger Account
                </Label>
                <Tooltip
                  className="ml-1"
                  data-for="contraLedgerAccount"
                  data-tip="The settlement will write a balancing entry to this account."
                />
                <ReactTooltip
                  id="contraLedgerAccount"
                  multiline
                  place="right"
                  data-type="dark"
                  data-effect="float"
                />
              </div>
              <FormikLedgerAccountAsyncSelect
                name="contraLedgerAccount"
                ledgerId={ledgerId}
              />
            </div>

            <div className="form-section additional-information-form-section max-w-[1176px] pt-4">
              <LedgerObjectMetadata
                initialMetadata="{}"
                headerText="Settlement Metadata"
              />
            </div>

            <div className="form-create form-create-wide">
              <div className="flex flex-row space-x-4 pt-5">
                <Button
                  fullWidth
                  onClick={(event: ButtonClickEventTypes) => {
                    handleLinkClick(`/ledgers/${ledgerId}`, event);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  name="upload"
                  disabled={isSubmitting || !isValid}
                  buttonType="primary"
                  onClick={() => handleSubmit()}
                >
                  Create
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </PageHeader>
  );
}

export default CreateLedgerAccountSettlementForm;
