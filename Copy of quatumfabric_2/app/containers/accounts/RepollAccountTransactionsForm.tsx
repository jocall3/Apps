import React, { useState } from "react";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import {
  MTContainer,
  ConfirmModal,
  Button,
  DateRangeFormValues,
} from "../../../common/ui-components";
import DateRangeSelectField from "../../../common/ui-components/DateRangeSelectField/DateRangeSelectField";
import { useRepollAccountTransactionsMutation } from "../../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../../common/utilities/useErrorBanner";

interface RepollAccountTransactionsFormValues {
  dateRange: DateRangeFormValues | null;
}

const INITIAL_VALUES: RepollAccountTransactionsFormValues = {
  dateRange: null,
};

interface RepollAccountTransactionsFormProps {
  internalAccountId: string;
}

const validate = Yup.object({
  dateRange: Yup.object().shape({
    gte: Yup.string().required("Start date is required"),
    lte: Yup.string().required("End date is required"),
  }),
});

export default function RepollAccountTransactionsForm({
  internalAccountId,
}: RepollAccountTransactionsFormProps) {
  const flashError = useErrorBanner();
  const [repollAccountTransactionsMutation] =
    useRepollAccountTransactionsMutation();
  const [isConfirmRepollOpen, setIsConfirmRepollOpen] = useState(false);
  const [inputDateRange, setInputDateRange] = useState<DateRangeFormValues>({});

  const submitRepollAccountTransactions = () => {
    if (!internalAccountId) {
      flashError("InternalAccount is null for some reason");
    }

    if (!inputDateRange) {
      flashError("dateRange is null for some reason");
    }

    const startDate: string = inputDateRange.gte || "";
    const endDateInclusive: string = inputDateRange.lte || "";
    repollAccountTransactionsMutation({
      variables: {
        input: {
          internalAccountId,
          startDate,
          endDateInclusive,
        },
      },
    })
      .then((result) => {
        if (result.data?.repollAccountTransactions?.errors?.length) {
          flashError(result.data?.repollAccountTransactions?.errors[0]);
        } else {
          window.location.reload();
        }
      })
      .catch((e: Error) => {
        flashError(e.message);
      })
      .finally(() => {
        setIsConfirmRepollOpen(false);
      });
  };

  return (
    <>
      <ConfirmModal
        isOpen={isConfirmRepollOpen}
        setIsOpen={setIsConfirmRepollOpen}
        title="Confirm Repoll Account Transactions"
        onConfirm={() => submitRepollAccountTransactions()}
        confirmType="confirm"
      >
        <div>
          Are you sure you want to repoll transactions for this time range?
        </div>
      </ConfirmModal>
      <Formik
        initialValues={INITIAL_VALUES}
        validateOnMount
        validationSchema={validate}
        onSubmit={({ dateRange }, actions) => {
          setInputDateRange(dateRange as DateRangeFormValues);
          setIsConfirmRepollOpen(true);
          actions.resetForm();
          actions.setSubmitting(false);
        }}
      >
        {(form) => (
          <Form>
            <MTContainer header="Repoll Account Transactions">
              <span className="text-xs text-gray-500">
                This tool repolls the transactions for this internal account for
                the specified time period.
              </span>
              <DateRangeSelectField
                fieldLabel="Date Range (Inclusive)"
                initialSelected="No Date Range Selected"
                options={[]}
                onChange={(event) => {
                  void form.setFieldValue("dateRange", event);
                }}
                disabled={form.isSubmitting}
                autoWidth
              />
              <Button
                buttonType="primary"
                isSubmit
                disabled={form.isSubmitting}
              >
                Repoll
              </Button>
            </MTContainer>
          </Form>
        )}
      </Formik>
    </>
  );
}
