import React, { useState } from "react";
import { Formik, FormikProps } from "formik";
import invariant from "ts-invariant";
import { Button } from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import { MappingResourceEnum } from "~/generated/dashboard/graphqlSchema";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import { DataIngestionStepsEnum } from "./utilities";
import MapRemainingColumnsForm, { RowData } from "./MapRemainingColumnsForm";
import MapRemainingColumnsPreview, {
  HoveredRowState,
} from "./MapRemainingColumnsPreview";

const NUM_ROWS_FOR_MAPPING = 10;
const CUSTOM_IDENTIFIER_REGEX = /^[A-Za-z0-9]+(_[A-Za-z0-9]+)*$/;

function MapRemainingColumns({
  setStep,
  dataType,
  csvData,
  csvHeaders,
  columnMappings,
  account,
  csvFile,
  onSubmit,
}: {
  setStep: (step: DataIngestionStepsEnum) => void;
  columnMappings: Record<string, string> | undefined;
  dataType: MappingResourceEnum | undefined;
  account: string | undefined;
  csvFile: File | undefined;
  csvData: Array<Record<string, string>> | null;
  csvHeaders: string[] | null;
  onSubmit: (values: Record<string, RowData>) => void;
}) {
  const handleLinkClick = useHandleLinkClick();
  const [hoveredRowState, setHoveredRowState] =
    useState<HoveredRowState | null>(null);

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

  const initialValues = csvHeaders.reduce((acc, header) => {
    if (Object.values(columnMappings).includes(header)) {
      return acc;
    }
    return {
      ...acc,
      [header]: {
        mapping: header,
        customIdentifier: false,
      },
    };
  }, {});

  return (
    <div>
      <Formik
        initialValues={initialValues}
        onSubmit={onSubmit}
        enableReinitialize
        validateOnChange
        validateOnMount
        validate={(values: Record<string, RowData>) => {
          const errors = {};
          Object.keys(values).forEach((column) => {
            if (!values[column].mapping) {
              errors[column] = {
                mapping: "A header is required",
              };
            } else if (
              values[column].customIdentifier &&
              !CUSTOM_IDENTIFIER_REGEX.test(values[column].mapping)
            ) {
              errors[column] = {
                mapping:
                  "Custom identifiers must conform to the required format.",
              };
            }
          });
          return errors;
        }}
      >
        {({
          handleSubmit,
          values,
          isValid,
        }: FormikProps<Record<string, RowData>>) => (
          <PageHeader
            title="Map Metadata"
            hideBreadCrumbs
            left={
              <span className="-ml-2 text-xl font-medium text-gray-500">
                {csvFile.name}
              </span>
            }
            action={
              <div className="grid grid-flow-col gap-4">
                <Button
                  buttonType="link"
                  onClick={(e) => handleLinkClick("/", e)}
                >
                  Exit
                </Button>
                <Button
                  onClick={() => {
                    setStep(DataIngestionStepsEnum.MapColumns);
                  }}
                >
                  Back
                </Button>
                <div
                  data-tip={
                    !isValid
                      ? "All columns must be mapped and correctly formatted."
                      : ""
                  }
                  data-place="left"
                  data-delay-show={200}
                >
                  <Button
                    disabled={!isValid}
                    buttonType="primary"
                    onClick={() => {
                      handleSubmit();
                    }}
                  >
                    Import
                  </Button>
                </div>
              </div>
            }
            contentClassName="!p-0"
          >
            <div className="flex">
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto bg-white p-6">
                <MapRemainingColumnsForm
                  columnNames={Object.keys(values)}
                  setHoveredRowState={setHoveredRowState}
                  hoveredRowState={hoveredRowState}
                  dataType={dataType}
                />
              </div>
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto border-l border-gray-100 p-6">
                <MapRemainingColumnsPreview
                  hoveredRowState={hoveredRowState}
                  csvData={csvData.slice(0, NUM_ROWS_FOR_MAPPING)}
                  rowCount={csvData.length}
                />
              </div>
            </div>
          </PageHeader>
        )}
      </Formik>
    </div>
  );
}

export default MapRemainingColumns;
