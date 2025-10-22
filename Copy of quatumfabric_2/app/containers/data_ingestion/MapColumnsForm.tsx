import React, { useEffect, useState } from "react";
import ReactTooltip from "react-tooltip";
import { Field, Form, FormikProps, useFormikContext } from "formik";
import { Icon, SelectField } from "~/common/ui-components";
import {
  MappingResourceEnum,
  useTransformCsvDataLazyQuery,
} from "~/generated/dashboard/graphqlSchema";
import RESOURCE_MAPPED_FIELDS from "~/generated/dashboard/constants/resourceMappedFields";
import { cn } from "~/common/utilities/cn";
import MappingColumnsIndicator from "./MappingColumnsIndicator";
import { selectStyles } from "./utilities";
import { HoveredRowState } from "./MapColumnsPreview";

const NUM_ROWS_FOR_TRANSFORM = 25;

function MappingRowIcon({
  completed,
  aiMatch,
  required,
}: {
  completed: boolean;
  aiMatch: boolean;
  required: boolean;
}) {
  if (completed && aiMatch) {
    return (
      <Icon
        iconName="arrow_forward"
        color="currentColor"
        className="text-ai-solid"
      />
    );
  }
  if (completed) {
    return (
      <Icon
        iconName="arrow_forward"
        color="currentColor"
        className="text-gray-500"
      />
    );
  }
  if (required) {
    return (
      <>
        <ReactTooltip
          className="break-word max-w-md whitespace-normal text-center"
          data-place="top"
          data-effect="float"
          delayShow={200}
          multiline
        />
        <Icon
          iconName="warning"
          data-tip="Required"
          color="currentColor"
          className="text-orange-300a"
        />
      </>
    );
  }
  return (
    <div data-delay-show={200} data-tip="No Match">
      <Icon iconName="clear" color="currentColor" className="text-gray-300" />
    </div>
  );
}

function MappingRow({
  attributeId,
  label,
  required,
  aiMatch,
  csvHeaders,
  loading,
  dataType,
  aiMappings,
  setHoveredRowState,
  hoveredRowState,
  account,
  csvData,
}: {
  attributeId: string;
  label: string;
  dataType: MappingResourceEnum;
  required: boolean;
  aiMatch: boolean;
  csvHeaders: Array<string>;
  loading: boolean;
  aiMappings?: Record<string, string>;
  setHoveredRowState: (hoveredRowState: HoveredRowState | null) => void;
  hoveredRowState: HoveredRowState | null;
  account: string;
  csvData: Array<Record<string, string>>;
}) {
  const [transformedData, setTransformedData] = useState<Array<string> | null>(
    null,
  );
  const [transformCsvData] = useTransformCsvDataLazyQuery();
  const { values } = useFormikContext<Record<string, string>>();

  useEffect(() => {
    if (values[attributeId]) {
      setTransformedData(null);
      void transformCsvData({
        variables: {
          internalAccountId: account,
          target: attributeId,
          data: csvData
            .map((row) => row[values[attributeId]])
            .slice(0, NUM_ROWS_FOR_TRANSFORM),
        },
      }).then((response) => {
        if (response.data?.transformCsvData) {
          setTransformedData(response.data?.transformCsvData);
          if (hoveredRowState) {
            setHoveredRowState({
              attributeId,
              transformedData: response.data?.transformCsvData,
            });
          }
        }
      });
    }
    // Fetch the transformed data on mount and whenever a mapping changes.
    // Purposefully not listing out all dependencies in this array because
    // it leads to infinite re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const headers = csvHeaders.map((header) => ({
    label: header,
    value: header,
  }));
  const EXPECTED_PAYMENT_TOOLTIP_MAPPING: Record<string, string> = {
    amount_lower_bound: "Minimum value of expected payment",
    amount_upper_bound: "Maximum value of expected payment",
    counterparty_id: "ID of counterparty expected for this payment",
    direction:
      "Credit or Debit, credit for expected to receive money and debit when being charged",
    date_lower_bound: "The earliest date the payment may come in",
    date_upper_bound: "The latest date the payment may come in",
    description: "Optional description for internal use",
    remittance_information: "Additional details about remittance",
    statement_descriptor:
      "The statement description you expect to see on the transaction",
    type: "One of ACH, wire, or check",
  };
  const TRANSACTION_TOOLTIP_MAPPING: Record<string, string> = {
    amount: "Value of transaction",
    as_of_date: "The date on which the transaction occurred",
    direction:
      "Credit or Debit. Credit when adding money to account, debit when removing money from account",
    posted: "True when the transaction is fully processed and completed",
    type: "The type of the transaction. Can be one of ACH, wire, check, RTP, or book",
    vendor_description: "Detailed text provided by vendor on transaction",
  };

  const DATA_INGESTION_TOOLTIP_MAPPING: Record<
    string,
    Record<string, string>
  > = {
    expected_payment: EXPECTED_PAYMENT_TOOLTIP_MAPPING,
    transaction: TRANSACTION_TOOLTIP_MAPPING,
  };

  const selectFieldStyles = selectStyles(aiMatch);

  return (
    <div
      onMouseEnter={() => setHoveredRowState({ attributeId, transformedData })}
      className={cn(
        "rounded p-1",
        hoveredRowState?.attributeId === attributeId && "bg-gray-25",
      )}
    >
      <Form>
        <div className="grid grid-cols-[1fr_52px_1fr]">
          <Field>
            {(fieldArgs: { form: FormikProps<Record<string, string>> }) => (
              <>
                <SelectField
                  selectValue={fieldArgs.form.values[attributeId]}
                  name={attributeId}
                  disabled={loading}
                  handleChange={(e) => {
                    void fieldArgs.form.setFieldValue(attributeId, e);
                  }}
                  options={headers}
                  placeholder="Select Column"
                  styles={selectFieldStyles}
                  isClearable
                />
                <div className="flex flex-col justify-center px-4">
                  <MappingRowIcon
                    aiMatch={
                      !!aiMappings &&
                      !!fieldArgs.form.values[attributeId] &&
                      aiMappings[attributeId] ===
                        fieldArgs.form.values[attributeId]
                    }
                    required={required}
                    completed={!!fieldArgs.form.values[attributeId]}
                  />
                </div>
              </>
            )}
          </Field>
          <span
            data-tip={DATA_INGESTION_TOOLTIP_MAPPING[dataType][attributeId]}
          >
            <div className="flex h-9 flex-col justify-center rounded border border-gray-200 bg-gray-25">
              <div className="pl-2">
                {label}
                {required && (
                  <span className="text-gray-400">&nbsp;(Required)</span>
                )}
              </div>
            </div>
          </span>
          <ReactTooltip
            multiline
            data-place="bottom"
            data-type="dark"
            data-effect="float"
          />
        </div>
      </Form>
    </div>
  );
}

function MapColumnsForm({
  dataType,
  csvHeaders,
  loading,
  aiMappings,
  setHoveredRowState,
  hoveredRowState,
  account,
  csvData,
}: {
  dataType: MappingResourceEnum;
  csvHeaders: string[];
  loading: boolean;
  aiMappings?: Record<string, string>;
  setHoveredRowState: (hoveredRowState: HoveredRowState | null) => void;
  hoveredRowState: HoveredRowState | null;
  account: string;
  csvData: Array<Record<string, string>>;
}) {
  return (
    <div>
      <MappingColumnsIndicator
        loading={loading}
        aiMappings={aiMappings}
        columnCount={csvHeaders.length}
      />
      <div className="pt-4">
        <div className="grid grid-cols-[1fr_52px_1fr] font-medium">
          <div className="flex items-center gap-2">
            <div>CSV Column</div>
            <Icon
              className="text-gray-500"
              iconName="document_text_outlined"
              color="currentColor"
              size="s"
            />
          </div>
          <div />
          <div className="flex items-center gap-2">
            <div>
              {dataType === MappingResourceEnum.ExpectedPayment
                ? "Expected Payment"
                : "Transaction"}{" "}
              Attribute
            </div>
            <Icon
              className="text-green-500"
              iconName="logo"
              color="currentColor"
              size="s"
            />
          </div>
        </div>
        <div className="grid gap-y-3 pt-2">
          {RESOURCE_MAPPED_FIELDS[dataType].map((field) => (
            <MappingRow
              key={field.id}
              label={field.label}
              required={field.required}
              aiMatch={!!aiMappings && Boolean(aiMappings[field.id])}
              dataType={dataType}
              csvHeaders={csvHeaders}
              attributeId={field.id}
              loading={loading}
              aiMappings={aiMappings}
              setHoveredRowState={setHoveredRowState}
              hoveredRowState={hoveredRowState}
              account={account}
              csvData={csvData}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default MapColumnsForm;
