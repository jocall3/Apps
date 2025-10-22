import React, { useRef, useState } from "react";
import * as Sentry from "@sentry/browser";
import * as yup from "yup";
import { isEmpty, isNil, omit } from "lodash";
import { Field, Form, Formik, FormikProps } from "formik";
import moment from "moment";
import {
  Button,
  FieldGroup,
  FieldsRow,
  Label,
  Layout,
  SelectGroup,
} from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import {
  AccountCapabilityFragment,
  useCreateQuoteMutation,
  useInternalAccountPaymentSelectionLazyQuery,
} from "~/generated/dashboard/graphqlSchema";
import {
  FormikCurrencyInput,
  FormikDatePicker,
  FormikErrorMessage,
} from "~/common/formik";
import { ISO_CODES } from "~/common/constants";
import {
  formatISODateTime,
  parseISODateTime,
} from "~/common/utilities/formatDate";
import FormikKeyValueInput, {
  FieldTypeEnum,
} from "~/common/formik/FormikKeyValueInput";
import { QUOTE } from "~/generated/dashboard/types/resources";
import { KeyValuePair } from "~/app/constants/payment_order_form";
import useErrorBanner from "~/common/utilities/useErrorBanner";
import { ForeignExchangeAmountEnum } from "~/app/constants";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "~/common/utilities/sanitizeAmount";
import useUserTimezone from "~/common/utilities/useUserTimezone";
import {
  fieldInvalid,
  sanitizeMetadata,
} from "../payment_order_form/PaymentOrderCreateUtils";
import PaymentCurrencySelect from "../payment_order_form/PaymentCurrencySelect";
import AccountSelect from "../AccountSelect";

interface QuoteFormValues {
  internalAccount?: Record<string, string> | null;
  currency: string; // used by the FormikCurrencyInputField
  baseCurrency: string;
  targetCurrency: string;
  baseAmount?: number | null;
  targetAmount?: number | null;
  effectiveDate: string | null;
  metadata?: KeyValuePair[] | null;
}

function CreateQuoteForm() {
  const flashError = useErrorBanner();
  const userTimeZone = useUserTimezone();
  const [amountType, setAmountType] = useState<string>(
    ForeignExchangeAmountEnum.TargetAmount,
  );
  const [accountCapabilities, setAccountCapabilities] = useState<
    Array<AccountCapabilityFragment> | undefined
  >(undefined);
  const formikRef = useRef<FormikProps<QuoteFormValues>>();
  const [createQuoteMutation, { loading }] = useCreateQuoteMutation();

  const [getInternalAccountPaymentSelectionQuery] =
    useInternalAccountPaymentSelectionLazyQuery();

  const getCapabilities = (originatingAccountId: string | null) => {
    if (!isNil(originatingAccountId) && !isEmpty(originatingAccountId)) {
      getInternalAccountPaymentSelectionQuery({
        variables: { internalAccountId: originatingAccountId },
      })
        .then(({ data: internalAccountPaymentSelectionData }) => {
          if (internalAccountPaymentSelectionData?.internalAccount) {
            if (
              internalAccountPaymentSelectionData.internalAccount
                ?.accountCapabilities
            ) {
              setAccountCapabilities(
                internalAccountPaymentSelectionData.internalAccount
                  .accountCapabilities as Array<AccountCapabilityFragment>,
              );
            }
          }

          void formikRef.current?.setFieldValue(
            "baseCurrency",
            internalAccountPaymentSelectionData?.internalAccount?.currency,
          );

          if (!formikRef.current?.values.targetCurrency) {
            void formikRef.current?.setFieldValue(
              "currency",
              internalAccountPaymentSelectionData?.internalAccount?.currency,
            );
          }
        })
        .catch((err) => {
          Sentry.captureException(err);
        });
    }
  };

  const initialValues = {
    internalAccount: null,
    baseCurrency: "",
    targetCurrency: "",
    currency: "USD",
    baseAmount: null,
    targetAmount: null,
    effectiveDate: null,
    metadata: null,
  };

  const validate = yup
    .object()
    .shape({
      internalAccount: yup
        .object()
        .nullable()
        .required("Internal account must be selected"),
      baseCurrency: yup.string().required("Base currency is required")!,
      targetCurrency: yup.string().required("Target currency is required"),
      baseAmount: yup.number().optional().nullable(),
      targetAmount: yup.number().optional().nullable(),
      effectiveDate: yup.string().optional().nullable(),
    })
    .test(
      "Amount is required",
      "Amount is required",
      (values, { createError }) => {
        if (!values.baseAmount && !values.targetAmount) {
          return createError({
            message: "Amount is required",
            path: amountType,
          });
        }

        return true;
      },
    );

  const submitForm = (
    <Button
      buttonType="primary"
      disabled={loading}
      onClick={() => {
        if (formikRef.current) {
          formikRef.current.handleSubmit();
        }
      }}
    >
      Create Quote
    </Button>
  );

  const onSubmit = (values: QuoteFormValues) => {
    const baseDecimalScale = getCurrencyDecimalScale(values?.baseCurrency);
    const targetDecimalScale = getCurrencyDecimalScale(values?.targetCurrency);

    const currentDate = moment(new Date())
      .tz(userTimeZone)
      .format("YYYY-MM-DD");

    createQuoteMutation({
      variables: {
        input: {
          input: {
            internalAccountId: values?.internalAccount?.value || "",
            baseCurrency: values?.baseCurrency,
            targetCurrency: values?.targetCurrency,
            baseAmount: values?.baseAmount
              ? sanitizeAmount(values?.baseAmount, baseDecimalScale)
              : null,
            targetAmount: values?.targetAmount
              ? sanitizeAmount(values?.targetAmount, targetDecimalScale)
              : null,
            effectiveAt: values?.effectiveDate || currentDate,
            metadata: JSON.stringify(
              sanitizeMetadata(values?.metadata, initialValues.metadata),
            ),
          },
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.requestQuote?.errors) {
          flashError(response?.requestQuote.errors);
        } else if (response?.requestQuote?.quote?.id) {
          window.location.href = `/quotes/${response?.requestQuote?.quote?.id}`;
        }
      })
      .catch((error: Error) => {
        const errorMessage = error?.message;
        flashError(errorMessage);
      });
  };
  return (
    <PageHeader title="Create FX Quote" right={submitForm} hideBreadCrumbs>
      <Formik
        initialValues={initialValues}
        onSubmit={(values) => {
          onSubmit(values);
        }}
        validateOnChange
        validationSchema={validate}
        innerRef={formikRef as React.RefObject<FormikProps<QuoteFormValues>>}
        enableReinitialize
      >
        {({ values, setFieldValue, setFieldTouched }) => (
          <Form>
            <Layout
              primaryContent={
                <div>
                  <FieldsRow>
                    <FieldGroup>
                      <Label>Internal Account</Label>
                      <Field
                        component={AccountSelect}
                        classes="w-full"
                        removeAllAccountsOption
                        name="internalAccount"
                        accountId={values.internalAccount?.value}
                        onAccountSelect={(account, accountData) => {
                          void setFieldValue(
                            "internalAccount",
                            omit(accountData, "__typename"),
                          );
                          getCapabilities(account as string);
                        }}
                      />
                      <FormikErrorMessage
                        name="internalAccount"
                        className="text-xs"
                      />
                    </FieldGroup>
                  </FieldsRow>

                  <FieldsRow columns={2}>
                    <FieldGroup>
                      <Label>Base Currency</Label>
                      <Field
                        id="baseCurrency"
                        name="baseCurrency"
                        component={PaymentCurrencySelect}
                        options={ISO_CODES.map((code) => ({
                          value: code,
                          label: code,
                        }))}
                        classNamePrefix="react-select"
                        className="currency-select"
                        accountCapabilities={accountCapabilities}
                        disabled
                      />
                      <FormikErrorMessage
                        name="baseCurrency"
                        className="text-xs"
                      />
                    </FieldGroup>
                    <FieldGroup>
                      <Label>Target Currency</Label>
                      <Field
                        id="targetCurrency"
                        name="targetCurrency"
                        component={PaymentCurrencySelect}
                        options={ISO_CODES.map((code) => ({
                          value: code,
                          label: code,
                        }))}
                        classNamePrefix="react-select"
                        className="currency-select"
                        onChangeCallback={(currency) => {
                          if (
                            amountType ===
                            ForeignExchangeAmountEnum.TargetAmount
                          ) {
                            void setFieldValue("currency", currency);
                          }
                        }}
                      />
                      <FormikErrorMessage
                        name="targetCurrency"
                        className="text-xs"
                      />
                    </FieldGroup>
                  </FieldsRow>
                  <FieldsRow>
                    <FieldGroup>
                      <Label>Amount</Label>
                      <Field
                        id="amount"
                        name={amountType}
                        component={FormikCurrencyInput}
                        onBlur={() => setFieldTouched(amountType, true, true)}
                        className="h-8 flex-grow rounded-sm border border-border-default px-2 py-1 text-sm placeholder-gray-600 outline-none hover:border-gray-300 focus:border-l focus:border-blue-500 disabled:bg-gray-100"
                      />
                      <FormikErrorMessage
                        name={amountType}
                        className="text-xs"
                      />
                    </FieldGroup>
                    <FieldGroup>
                      <Label className="mt-4" />
                      <SelectGroup
                        labelClasses="font-normal text-sm"
                        selectOptions={[
                          {
                            text: "Base Amount",
                            value: ForeignExchangeAmountEnum.BaseAmount,
                            id: ForeignExchangeAmountEnum.BaseAmount,
                          },
                          {
                            text: "Target Amount",
                            value: ForeignExchangeAmountEnum.TargetAmount,
                            id: ForeignExchangeAmountEnum.TargetAmount,
                          },
                        ]}
                        onChange={(value) => {
                          if (
                            value === ForeignExchangeAmountEnum.TargetAmount
                          ) {
                            void setFieldValue(
                              ForeignExchangeAmountEnum.TargetAmount,
                              values.baseAmount,
                            );
                            void setFieldValue(
                              ForeignExchangeAmountEnum.BaseAmount,
                              undefined,
                            );

                            void setFieldValue(
                              "currency",
                              values.targetCurrency,
                            );
                          }

                          if (value === ForeignExchangeAmountEnum.BaseAmount) {
                            void setFieldValue(
                              ForeignExchangeAmountEnum.BaseAmount,
                              values.targetAmount,
                            );
                            void setFieldValue(
                              ForeignExchangeAmountEnum.TargetAmount,
                              undefined,
                            );

                            void setFieldValue("currency", values.baseCurrency);
                          }

                          setAmountType(value as string);
                        }}
                        value={amountType}
                      />
                    </FieldGroup>
                  </FieldsRow>

                  <FieldsRow>
                    <FieldGroup>
                      <Label>Effective Date</Label>
                      <Field
                        name="effectiveDate"
                        component={FormikDatePicker}
                        dateFormatter={formatISODateTime}
                        dateParser={parseISODateTime}
                        className="w-full"
                        placeholder="ASAP"
                        filterDate={(date: Date) =>
                          moment.tz(userTimeZone).isSameOrBefore(date, "day")
                        }
                      />
                      <FormikErrorMessage
                        name="effectiveDate"
                        className="text-xs"
                      />
                    </FieldGroup>
                  </FieldsRow>

                  <FieldGroup className="w-full">
                    <FormikKeyValueInput
                      fieldType={FieldTypeEnum.Metadata}
                      fieldInvalid={fieldInvalid}
                      resource={QUOTE}
                    />
                  </FieldGroup>
                </div>
              }
              secondaryContent={<div />}
            />
          </Form>
        )}
      </Formik>
    </PageHeader>
  );
}

export default CreateQuoteForm;
