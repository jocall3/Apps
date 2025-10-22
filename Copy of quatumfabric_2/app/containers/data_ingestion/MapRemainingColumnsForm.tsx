import { Field, Form, FormikProps, useFormikContext } from "formik";
import React from "react";
import ReactTooltip from "react-tooltip";
import {
  Icon,
  Input,
  Checkbox,
  Label,
  FieldGroup,
  Clickable,
  Tooltip,
} from "~/common/ui-components";
import { cn } from "~/common/utilities/cn";
import { MappingResourceEnum } from "~/generated/dashboard/graphqlSchema";
import { HoveredRowState } from "./MapRemainingColumnsPreview";

export type RowData = { mapping: string; customIdentifier: boolean };

const MAX_MATCH_COLUMNS = 5;

function showMatchFieldColumn(dataType: MappingResourceEnum) {
  return dataType === MappingResourceEnum.ExpectedPayment;
}

function MappingRow({
  columnName,
  loading,
  setHoveredRowState,
  hoveredRowState,
  dataType,
}: {
  columnName: string;
  loading?: boolean;
  setHoveredRowState: (hoveredRowState: HoveredRowState | null) => void;
  hoveredRowState: HoveredRowState | null;
  dataType: MappingResourceEnum;
}) {
  const { values, setFieldValue, errors } =
    useFormikContext<Record<string, RowData>>();

  const disableCustomIdentifier =
    showMatchFieldColumn(dataType) &&
    !values[columnName].customIdentifier &&
    Object.keys(values).filter((column) => values[column].customIdentifier)
      .length === MAX_MATCH_COLUMNS;

  return (
    <div
      onMouseEnter={() =>
        setHoveredRowState({
          columnName,
          transformedHeader: values[columnName].mapping,
        })
      }
      className={cn(
        "rounded p-1",
        hoveredRowState?.columnName === columnName && "bg-gray-25",
      )}
    >
      <Form>
        <div
          className={cn(
            "grid",
            showMatchFieldColumn(dataType)
              ? "grid-cols-[2fr_52px_1.8fr_1.5fr]"
              : "grid-cols-[1fr_52px_1fr]",
          )}
        >
          <Field name={columnName}>
            {() => (
              <>
                <Input disabled value={columnName} onChange={() => {}} />
                <div className="flex flex-col justify-center px-4">
                  <Icon
                    iconName="arrow_forward"
                    color="currentColor"
                    className="text-gray-300"
                  />
                </div>
                <Field
                  name="mapping"
                  component={Input}
                  disabled={loading}
                  value={values[columnName]?.mapping}
                  invalid={errors[columnName]?.mapping}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(`${columnName}.mapping`, e.target.value);
                    if (hoveredRowState) {
                      setHoveredRowState({
                        columnName,
                        transformedHeader: e.target.value,
                      });
                    }
                  }}
                />
                {showMatchFieldColumn(dataType) && (
                  <Field name="customIdentifier">
                    {(fieldArgs: {
                      form: FormikProps<Record<string, RowData>>;
                    }) => (
                      <Clickable
                        cursorStyle={
                          disableCustomIdentifier ? "not-allowed" : "pointer"
                        }
                        onClick={(e) => {
                          if (disableCustomIdentifier) {
                            return;
                          }
                          e.stopPropagation();
                          void fieldArgs.form.setFieldValue(
                            `${columnName}.customIdentifier`,
                            !fieldArgs.form.values[columnName].customIdentifier,
                          );
                        }}
                      >
                        <div
                          className={cn(
                            "ml-4 flex h-8 justify-center rounded border",
                            disableCustomIdentifier && "bg-gray-50",
                            fieldArgs.form.values[columnName]
                              ?.customIdentifier &&
                              "border-blue-200 bg-blue-25",
                          )}
                        >
                          <FieldGroup direction="left-to-right">
                            <Checkbox
                              checked={
                                !!fieldArgs.form.values[columnName]
                                  ?.customIdentifier
                              }
                              disabled={disableCustomIdentifier}
                              onChange={() => {
                                void fieldArgs.form.setFieldValue(
                                  `${columnName}.customIdentifier`,
                                  !fieldArgs.form.values[columnName]
                                    .customIdentifier,
                                );
                              }}
                            />
                            <Label
                              className={cn(
                                disableCustomIdentifier
                                  ? "cursor-not-allowed"
                                  : "cursor-pointer",
                              )}
                            >
                              Select
                            </Label>
                          </FieldGroup>
                        </div>
                      </Clickable>
                    )}
                  </Field>
                )}
              </>
            )}
          </Field>
        </div>
      </Form>
    </div>
  );
}

function MapRemainingColumnsForm({
  columnNames,
  setHoveredRowState,
  hoveredRowState,
  dataType,
}: {
  columnNames: string[];
  setHoveredRowState: (hoveredRowState: HoveredRowState | null) => void;
  hoveredRowState: HoveredRowState | null;
  dataType: MappingResourceEnum;
}) {
  const { values } = useFormikContext<Record<string, RowData>>();
  return (
    <div>
      <div
        className={cn(
          "grid pl-1 pr-5",
          showMatchFieldColumn(dataType)
            ? "grid-cols-[2fr_52px_1.8fr_1.5fr]"
            : "grid-cols-[1fr_52px_1fr]",
        )}
      >
        <div className="font-medium">CSV Column</div>
        <div />
        <div className="font-medium">Metadata Key</div>
        {showMatchFieldColumn(dataType) && (
          <div className="ml-3 font-medium">
            <Label>
              Custom Identifiers{" "}
              {
                Object.keys(values).filter(
                  (column) => values[column].customIdentifier,
                ).length
              }
              /{MAX_MATCH_COLUMNS}
              <div>
                <ReactTooltip
                  multiline
                  data-place="top"
                  data-type="dark"
                  data-effect="float"
                />
                <Tooltip
                  className="tooltip-holder"
                  data-tip="<div><div>These columns will be used for reconciliation matching.</div>
                  <div>&nbsp;</div>
                <div>Custom identifier headers may consist of only letters, numbers and underscores, and must start with a letter or number.</div> 
                <div>Values must be less than 100 characters.</div></div>"
                  data-html
                />
              </div>
            </Label>
          </div>
        )}
      </div>
      <div className="grid gap-y-4 pr-6 pt-2">
        {columnNames.map((columnName) => (
          <MappingRow
            key={columnName}
            columnName={columnName}
            setHoveredRowState={setHoveredRowState}
            hoveredRowState={hoveredRowState}
            dataType={dataType}
          />
        ))}
      </div>
    </div>
  );
}

export default MapRemainingColumnsForm;
