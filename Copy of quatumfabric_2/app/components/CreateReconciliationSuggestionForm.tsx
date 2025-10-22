import React from "react";
import { ApolloQueryResult } from "@apollo/client";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import {
  StrategiesQuery,
  useCreateReconciliationSuggestionMutation,
  BatchTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../common/utilities/useErrorBanner";
import {
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "../../common/formik";
import { Button, FieldGroup, Label } from "../../common/ui-components";
import FileTransferBatchTotalsView from "./FileTransferBatchTotalsView";

export interface Props {
  transactionId: string;
  refetchStrategies: () => Promise<ApolloQueryResult<StrategiesQuery>>;
}

const validate = Yup.object({
  transactableId: Yup.string().required("Transactable ID is required"),
  transactableType: Yup.string().required("Transactable type is required"),
});

const TRANSACTABLE_OPTIONS = [
  { label: "Payment Order", value: "PaymentOrder" },
  { label: "Incoming Payment Detail", value: "IncomingPaymentDetail" },
  { label: "Return", value: "Return" },
  { label: "Reversal", value: "Reversal" },
  { label: "Paper Item", value: "PaperItem" },
  { label: "Payment Order Batch", value: "PaymentOrderBatch" },
];

export default function CreateReconciliationSuggestionForm({
  transactionId,
  refetchStrategies,
}: Props) {
  const [createReconciliationSuggestion] =
    useCreateReconciliationSuggestionMutation({
      refetchQueries: ["ReconciliationSuggestionsView"],
    });

  const flashError = useErrorBanner();

  const batchTypeFromTransactableType = (
    transactableType: string | undefined,
  ): BatchTypeEnum | undefined => {
    if (transactableType != null) {
      switch (transactableType) {
        case "PaymentOrderBatch":
          return BatchTypeEnum.PaymentOrderBatch;
        case "ReturnReport":
          return BatchTypeEnum.ReturnReport;
        case "ReversalBatch":
          return BatchTypeEnum.ReversalBatch;
        default:
          return undefined;
      }
    }

    return undefined;
  };

  const showBatchSummary = (
    transactableId: string,
    transactableType: string,
  ) => {
    const batchType = batchTypeFromTransactableType(transactableType);
    if (batchType === undefined) {
      return null;
    }

    return (
      <div>
        <Label id="batchPreview">Batch Summary</Label>
        <FileTransferBatchTotalsView
          batchId={transactableId}
          batchType={batchType}
        />
      </div>
    );
  };

  const onSubmit = (transactableId: string, transactableType: string) => {
    createReconciliationSuggestion({
      variables: {
        input: {
          transactionId,
          transactableType,
          transactableId,
        },
      },
    })
      .then((result) => {
        if (result.errors) {
          flashError("Something went wrong!");
        } else if (
          result.data?.createReconciliationSuggestion?.errors?.length
        ) {
          flashError(result.data.createReconciliationSuggestion.errors[0]);
        } else {
          void refetchStrategies();
        }
      })
      .catch((err: Error) => {
        flashError(err.message);
      });
  };

  return (
    <Formik
      initialValues={{ transactableType: "", transactableId: "" }}
      onSubmit={({ transactableType, transactableId }, actions) => {
        onSubmit(transactableId, transactableType);
        actions.resetForm();
        actions.setSubmitting(false);
      }}
      validationSchema={validate}
    >
      {({ values, isSubmitting }) => (
        <Form>
          <FieldGroup>
            <Label id="transactableType">Transactable Type</Label>
            <Field
              id="transactableType"
              name="transactableType"
              component={FormikSelectField}
              options={TRANSACTABLE_OPTIONS}
            />
            <FormikErrorMessage name="transactableType" />
          </FieldGroup>
          <FieldGroup>
            <Label id="transactableId">Transactable ID</Label>
            <Field
              id="transactableId"
              name="transactableId"
              component={FormikInputField}
            />

            {showBatchSummary(values.transactableId, values.transactableType)}
            <FormikErrorMessage name="transactableId" />
          </FieldGroup>
          <Button buttonType="primary" isSubmit disabled={isSubmitting}>
            Create
          </Button>
        </Form>
      )}
    </Formik>
  );
}
