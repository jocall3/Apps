import React, { useEffect } from "react";
import { Field, useFormikContext } from "formik";
import { Toggle } from "../../../common/ui-components";
import { FormValues } from "../../constants/payment_order_form";
import { PAYMENT_TYPES_WITH_TM } from "../../constants";
import { useTransactionMonitoringQuery } from "../../../generated/dashboard/graphqlSchema";
import FormikKeyValueInput, {
  FieldTypeEnum,
} from "../../../common/formik/FormikKeyValueInput";
import { fieldInvalid } from "./PaymentOrderCreateUtils";
import { PAYMENT_ORDER } from "../../../generated/dashboard/types/resources";

const TRANSACTION_MONITORING_FIELD = "transactionMonitoringEnabled";

interface TransactionMonitoringProps {
  isEditForm: boolean;
}

function TransactionMonitoring({ isEditForm }: TransactionMonitoringProps) {
  const {
    values: { paymentType, receivingAccountId, transactionMonitoringEnabled },
    setFieldValue,
  } = useFormikContext<FormValues>();
  const monitoringAllowedForPaymentType =
    paymentType && PAYMENT_TYPES_WITH_TM.includes(paymentType);

  const { data: transactionMonitoringData } = useTransactionMonitoringQuery({
    skip: receivingAccountId === null,
  });

  const externalAccountTransactionMonitoringEnabled = transactionMonitoringData
    ? transactionMonitoringData?.permissionlessOrganizationComplianceSetting
        ?.transactionMonitoringEnabled
    : false;

  useEffect(() => {
    const toggleOff =
      !monitoringAllowedForPaymentType ||
      !externalAccountTransactionMonitoringEnabled;
    if (transactionMonitoringEnabled && toggleOff) {
      void setFieldValue(TRANSACTION_MONITORING_FIELD, false);
    }
  }, [
    paymentType,
    monitoringAllowedForPaymentType,
    setFieldValue,
    externalAccountTransactionMonitoringEnabled,
    transactionMonitoringEnabled,
  ]);

  return externalAccountTransactionMonitoringEnabled && !isEditForm ? (
    <div className="flex flex-col gap-1">
      <Field
        id="transactionMonitoringToggle"
        name={TRANSACTION_MONITORING_FIELD}
        component={Toggle}
        label="Enable Transaction Monitoring"
        disabled={!monitoringAllowedForPaymentType}
        checked={transactionMonitoringEnabled}
        labelClassName="text-gray-800 font-medium"
        handleChange={() => {
          void setFieldValue(
            TRANSACTION_MONITORING_FIELD,
            !transactionMonitoringEnabled,
          );
        }}
      />
      <p className="ml-9 text-xs text-text-muted">
        If enabled, we will monitor the payment order for compliance and fraud
        related issues. Additional fields for compliance rule metadata will be
        made available when enabled.
      </p>
      {transactionMonitoringEnabled && (
        <div className="pt-2">
          <FormikKeyValueInput
            fieldType={FieldTypeEnum.ComplianceRuleMetadata}
            fieldInvalid={fieldInvalid}
            resource={PAYMENT_ORDER}
          />
        </div>
      )}
    </div>
  ) : null;
}

export default TransactionMonitoring;
