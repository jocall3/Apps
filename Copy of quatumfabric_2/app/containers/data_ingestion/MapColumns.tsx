import React, { useEffect, useState } from "react";
import { Formik, FormikProps } from "formik";
import invariant from "ts-invariant";
import { Button } from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import {
  ColumnMappingsFromCsvQuery,
  MappingResourceEnum,
  useColumnMappingsFromCsvQuery,
} from "~/generated/dashboard/graphqlSchema";
import RESOURCE_MAPPED_FIELDS from "~/generated/dashboard/constants/resourceMappedFields";
import { DataIngestionStepsEnum } from "./utilities";
import MapColumnsForm from "./MapColumnsForm";
import MapColumnsPreview, { HoveredRowState } from "./MapColumnsPreview";

const NUM_ROWS_FOR_MAPPING = 10;

type MapColumnFormValues = {
  [attribute: string]: string;
};

/*
 * Parses the response from the backend, and determines whether
 * or not to update the cached ai mapping values
 */
function useSetAiMappings(
  columnMappings: Record<string, string> | undefined,
  data: ColumnMappingsFromCsvQuery | undefined,
  aiMappings: Record<string, string> | undefined,
  setAiMappings: (aiMappings: Record<string, string>) => void,
) {
  let parsedAiMappings = aiMappings;
  // Only parse (and subsequently update) if
  // no column mappings have been made yet
  if (!columnMappings) {
    parsedAiMappings =
      data && data.columnMappingsFromCsv
        ? data.columnMappingsFromCsv.reduce<Record<string, string>>(
            (acc, value) => ({
              ...acc,
              [value.target]: value.header,
            }),
            {},
          )
        : {};
  }
  // Stringify the ai mappings to compare by value
  const stringifiedParsedAiMappings = JSON.stringify(parsedAiMappings);
  useEffect(() => {
    // Only set the ai mappings if they have changed.
    setAiMappings(parsedAiMappings || {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stringifiedParsedAiMappings]);
}

function MapColumns({
  setStep,
  dataType,
  csvData,
  csvHeaders,
  setColumnMappings,
  account,
  columnMappings,
  csvFile,
  setAiMappings,
  aiMappings,
}: {
  setStep: (step: DataIngestionStepsEnum) => void;
  setColumnMappings: (mappings: Record<string, string>) => void;
  dataType: MappingResourceEnum | null | undefined;
  csvData: Array<Record<string, string>> | null;
  columnMappings: Record<string, string> | undefined;
  csvHeaders: string[] | null;
  account: string | undefined;
  csvFile: File | undefined;
  setAiMappings: (aiMappings: Record<string, string>) => void;
  aiMappings: Record<string, string>;
}) {
  invariant(
    dataType,
    "Data type must be selected before moving to mapping step",
  );
  invariant(csvData, "Csv must be selected before moving to mapping step");
  invariant(csvHeaders, "Csv must be selected before moving to mapping step");
  invariant(csvFile, "Csv must be selected before moving to mapping step");
  invariant(account, "Account must be selected before moving to mapping step");
  const handleLinkClick = useHandleLinkClick();
  const [hoveredRowState, setHoveredRowState] =
    useState<HoveredRowState | null>(null);

  const { loading, data } = useColumnMappingsFromCsvQuery({
    variables: {
      internalAccountId: account,
      resource: dataType,
      csv: {
        headers: csvHeaders,
        rows: csvData
          .map((csvRow) => Object.values(csvRow))
          .slice(0, NUM_ROWS_FOR_MAPPING),
      },
    },
    fetchPolicy: "network-only",
    skip: !!columnMappings,
  });

  useSetAiMappings(columnMappings, data, aiMappings, setAiMappings);

  return (
    <div>
      <Formik
        initialValues={columnMappings || aiMappings}
        onSubmit={(values) => {
          setColumnMappings(values);
        }}
        enableReinitialize
        validateOnChange
        validateOnMount
        validate={(values) => {
          const requiredFields = RESOURCE_MAPPED_FIELDS[dataType].filter(
            (field) => field.required,
          );
          const errors = {};
          requiredFields.forEach((field) => {
            if (!values[field.id]) {
              errors[field.id] = `${field.label} is required.`;
            }
          });
          return errors;
        }}
      >
        {({
          isValid,
          handleSubmit,
          values,
        }: FormikProps<MapColumnFormValues>) => (
          <PageHeader
            hideBreadCrumbs
            title="Map Standard Columns"
            crumbs={[
              { name: "Data Import" },
              {
                name: "Imports",
                path: "/imports",
              },
              {
                name: "New",
              },
            ]}
            left={
              <span className="-ml-2 text-xl font-medium text-gray-500">
                {csvFile.name}
              </span>
            }
            action={
              <div className="grid grid-flow-col gap-4">
                <Button
                  buttonType="link"
                  onClick={(e) => {
                    handleLinkClick("/", e);
                  }}
                >
                  Exit
                </Button>
                <Button
                  onClick={() => {
                    setColumnMappings(values);
                    setStep(DataIngestionStepsEnum.Upload);
                  }}
                >
                  Back
                </Button>
                <div
                  data-tip={
                    !isValid
                      ? "All required attributes must be mapped before continuing."
                      : ""
                  }
                  data-place="left"
                  data-delay-show={200}
                >
                  <Button
                    buttonType="primary"
                    disabled={!isValid}
                    onClick={() => {
                      handleSubmit();
                      setTimeout(() =>
                        setStep(DataIngestionStepsEnum.MapRemainingColumns),
                      );
                    }}
                    isSubmit
                  >
                    Continue
                  </Button>
                </div>
              </div>
            }
            // This is to remove the padding, allowing for a full-height dividing line.
            contentClassName="!p-0"
          >
            <div className="flex">
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto bg-white p-6">
                <MapColumnsForm
                  dataType={dataType}
                  csvHeaders={csvHeaders}
                  loading={loading}
                  aiMappings={aiMappings}
                  setHoveredRowState={setHoveredRowState}
                  hoveredRowState={hoveredRowState}
                  account={account}
                  csvData={csvData}
                />
              </div>
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto border-l border-gray-100 p-6">
                <MapColumnsPreview
                  hoveredRowState={hoveredRowState}
                  mappings={values}
                  dataType={dataType}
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

export default MapColumns;
