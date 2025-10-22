import React, { useState, useEffect } from "react";
import { Prompt } from "react-router-dom";
import invariant from "ts-invariant";
import {
  ColumnMappingInput,
  MappingResourceEnum,
  RemainingColumnMappingInput,
  useSubmitCsvMutation,
} from "~/generated/dashboard/graphqlSchema";
import UploadData from "./UploadData";
import MapColumns from "./MapColumns";
import MapRemainingColumns from "./MapRemainingColumns";
import { DataIngestionStepsEnum } from "./utilities";
import { RowData } from "./MapRemainingColumnsForm";
import useErrorBanner from "~/common/utilities/useErrorBanner";
import ProgressModal from "./ProgressModal";
import { SequenceHeader } from "~/common/ui-components/SequenceHeader/SequenceHeader";

function useBeforeUnloadHandler(showAlert: boolean) {
  // https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event
  const beforeUnloadHandler = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation(); //

    // Included for legacy support, e.g. Chrome/Edge < 119, preventing default will do this on modern browsers.
    // Modern browsers will override this with their own UI.
    // eslint-disable-next-line no-param-reassign
    event.returnValue = true;

    // This removes the green loading bar that we show on page transition.
    // Since we set `beforeunload` in `useNavigationLoadingBar`, before attaching this event listener,
    // it will always fire, even with `event.stopImmediatePropagation`.
    const navigationLoadingBar = document.getElementById(
      "navigation-loading-bar",
    );

    if (navigationLoadingBar) {
      navigationLoadingBar.remove();
    }
  };

  useEffect(() => {
    if (showAlert) {
      window.addEventListener("beforeunload", beforeUnloadHandler);
    } else {
      window.removeEventListener("beforeunload", beforeUnloadHandler);
    }

    return () => {
      window.removeEventListener("beforeunload", beforeUnloadHandler);
    };
  }, [showAlert]);
}

const prepareMappings = (
  colMappings: Record<string, string>,
  remainingColMappings: Record<string, RowData> | undefined,
) => {
  const submittableColMappings = Object.keys(colMappings)
    .reduce<Array<ColumnMappingInput>>(
      (acc, attributeId) => [
        ...acc,
        {
          header: colMappings[attributeId],
          target: attributeId,
        },
      ],
      [],
    )
    .filter((mapping) => mapping.header);
  invariant(remainingColMappings, "Columns must be mapped before submitting");
  const submittableRemainingMappings = Object.keys(remainingColMappings).reduce<
    Array<RemainingColumnMappingInput>
  >(
    (acc, attributeId) => [
      ...acc,
      {
        target: remainingColMappings[attributeId].mapping,
        header: attributeId,
        customIdentifier: remainingColMappings[attributeId].customIdentifier,
      },
    ],
    [],
  );
  return { submittableColMappings, submittableRemainingMappings };
};

function DataIngestion() {
  const flashError = useErrorBanner();
  const [step, setStep] = useState<DataIngestionStepsEnum>(
    DataIngestionStepsEnum.Upload,
  );
  const [account, setAccount] = useState<string>();
  const [dataType, setDataType] = useState<MappingResourceEnum | undefined>(
    MappingResourceEnum.ExpectedPayment,
  );
  const [csvData, setCsvData] = useState<Array<Record<string, string>> | null>(
    null,
  );
  const [columnMappings, setColumnMappings] =
    useState<Record<string, string>>();
  const [aiMappings, setAiMappings] = useState<Record<string, string>>({});
  const [csvFile, setCsvFile] = useState<File>();
  const [csvHeaders, setCsvHeaders] = useState<string[] | null>(null);
  const [bulkImportId, setBulkImportId] = useState<string | null>(null);
  const [ingestionComplete, setIngestionComplete] = useState<boolean>(false);

  const [submitCsv] = useSubmitCsvMutation();

  useBeforeUnloadHandler(!!csvData && !ingestionComplete);

  function handleSubmit(values: Record<string, RowData>) {
    invariant(
      dataType,
      "Data type must be selected before moving to mapping step",
    );
    invariant(
      account,
      "Internal Account must be selected before moving to mapping remaining columns step",
    );
    invariant(
      csvData && csvFile && csvHeaders,
      "Csv must be selected before moving to mapping remaining columns step",
    );
    invariant(
      columnMappings,
      "Columns must be mapped before moving to mapping remaining columns step",
    );

    const { submittableColMappings, submittableRemainingMappings } =
      prepareMappings(columnMappings, values);
    submitCsv({
      variables: {
        internalAccountId: account,
        resource: dataType,
        csv: csvFile,
        mappings: submittableColMappings,
        remainingColumnMappings: submittableRemainingMappings,
      },
    })
      .then((result) => {
        if (
          result.data?.submitCsv?.errors.length ||
          !result.data?.submitCsv?.bulkImport?.id
        ) {
          const serverError = result.data?.submitCsv?.errors?.[0];
          flashError(serverError || "Something went wrong");
        } else {
          setBulkImportId(result.data?.submitCsv?.bulkImport?.id);
        }
      })
      .catch((err: Error) => {
        flashError(err.message);
      });
  }

  const renderStep = () => {
    if (step === DataIngestionStepsEnum.Upload) {
      return (
        <UploadData
          account={account}
          dataType={dataType}
          csvHeaders={csvHeaders}
          setCsvHeaders={setCsvHeaders}
          csvData={csvData}
          csvFile={csvFile}
          setCsvFile={setCsvFile}
          setCsvData={setCsvData}
          setDataType={setDataType}
          setAccount={setAccount}
          setStep={setStep}
          setColumnMappings={setColumnMappings}
          setAiMappings={setAiMappings}
        />
      );
    }
    if (step === DataIngestionStepsEnum.MapColumns) {
      return (
        <MapColumns
          setStep={setStep}
          dataType={dataType}
          columnMappings={columnMappings}
          csvHeaders={csvHeaders}
          csvData={csvData}
          csvFile={csvFile}
          setColumnMappings={setColumnMappings}
          account={account}
          setAiMappings={setAiMappings}
          aiMappings={aiMappings}
        />
      );
    }

    return (
      <MapRemainingColumns
        setStep={setStep}
        dataType={dataType}
        csvHeaders={csvHeaders}
        account={account}
        csvFile={csvFile}
        columnMappings={columnMappings}
        csvData={csvData}
        onSubmit={handleSubmit}
      />
    );
  };

  return (
    <>
      {/* This will only block in-app navigation. See `useEffect` above for blocking browser navigation. */}
      <Prompt
        when={!!csvData && !ingestionComplete}
        message={() =>
          `Your changes are not saved. Are you sure you want to exit this flow?`
        }
      />

      <SequenceHeader>
        <SequenceHeader.Item isActive={step === DataIngestionStepsEnum.Upload}>
          Upload data
        </SequenceHeader.Item>
        <SequenceHeader.Item
          isActive={step === DataIngestionStepsEnum.MapColumns}
        >
          Map columns
        </SequenceHeader.Item>
        <SequenceHeader.Item
          isActive={step === DataIngestionStepsEnum.MapRemainingColumns}
        >
          Map metadata
        </SequenceHeader.Item>
      </SequenceHeader>

      {renderStep()}
      {bulkImportId && csvData && dataType && (
        <ProgressModal
          bulkImportId={bulkImportId}
          recordCount={csvData.length}
          dataType={dataType}
          onComplete={() => setIngestionComplete(true)}
        />
      )}
    </>
  );
}

export default DataIngestion;
