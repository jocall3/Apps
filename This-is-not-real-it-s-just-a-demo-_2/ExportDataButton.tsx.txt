import React, { useState } from "react";
import { FetchResult } from "@apollo/client";
import { omit } from "lodash";
import { cn } from "~/common/utilities/cn";
import { parseQuery } from "~/common/utilities/queryString";
import {
  ExportDataToFileMutation,
  ExportFileEnum,
  ExportObjectEnum,
  useExportDataToFileMutation,
} from "~/generated/dashboard/graphqlSchema";
import {
  ActionItem,
  Button,
  Icon,
  Popover,
  PopoverTrigger,
  PopoverPanel,
  ButtonProps,
} from "../../common/ui-components";
import { QUERY_KEYS_TO_OMIT } from "../constants";
import { useDispatchContext } from "../MessageProvider";
import useQueryParams from "./filter/useQueryParams";

const HISTORICAL_EXPORT_TYPES: Record<string, string> = {};
HISTORICAL_EXPORT_TYPES[ExportObjectEnum.AuditRecord] = "Audit Record";
HISTORICAL_EXPORT_TYPES[ExportObjectEnum.RequestLog] = "Request Log";

export type ExportFileType = "csv";
export type ExportButtonType = "normal" | "subtle";

interface ExportCSVButtonProps {
  buttonHeight?: ButtonProps["buttonHeight"];
  buttonType?: ExportButtonType;
  disabled?: boolean;
  label?: string;
  onClick?: () => void;
}

export function ExportCSVButton({
  buttonHeight,
  buttonType,
  disabled,
  label,
  onClick,
}: ExportCSVButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      buttonHeight={buttonHeight}
      className={
        buttonHeight === "extra-small" ? "pb-0.5 pl-3 pt-0.5" : undefined
      }
    >
      <Icon
        iconName="download_to"
        className="text-gray-700"
        size={
          buttonType === "subtle" || buttonHeight === "extra-small" ? "s" : "m"
        }
      />
      {buttonType === "subtle" ? "" : label || "Download"}
    </Button>
  );
}

type ExportDataParamsType = {
  params?: Record<string, unknown>;
  dropdownLabel?: string;
  overrideExportableType?: ExportObjectEnum;
};

export type ExportDataParams =
  | Array<ExportDataParamsType>
  | ExportDataParamsType;

export interface ExportDataButtonProps {
  exportableType: ExportObjectEnum;
  exportDataParams?: ExportDataParams;
  buttonType?: ExportButtonType;
  buttonHeight?: ButtonProps["buttonHeight"];
  filterName?: string;
  filtersToLegacyFormat?: (
    query: Record<string, unknown>,
  ) => Record<string, unknown>;
  scopedParamName?: string;
  iconOnly?: boolean;
}

function ExportDataButton({
  exportableType,
  exportDataParams,
  buttonType = "normal",
  buttonHeight,
  filterName,
  filtersToLegacyFormat,
  scopedParamName,
  iconOnly,
}: ExportDataButtonProps) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();

  const [disabled, setDisabled] = useState<boolean>(false);

  const [exportDataToFile] = useExportDataToFileMutation();
  const [getFilters] = useQueryParams();

  function initiateExport(
    params?: Record<string, unknown>,
    overrideExportableType?: ExportObjectEnum,
  ) {
    setDisabled(true);

    let sanitizedParams = omit(
      { ...params, ...parseQuery(scopedParamName) },
      QUERY_KEYS_TO_OMIT,
    );
    if (filterName && filtersToLegacyFormat) {
      sanitizedParams = {
        ...sanitizedParams,
        ...filtersToLegacyFormat(getFilters(filterName)),
      };
    }

    const exportExportableType = overrideExportableType || exportableType;

    exportDataToFile({
      variables: {
        input: {
          input: {
            objectType: exportExportableType,
            fileType: ExportFileEnum.Csv, // CSV is currently the only supported file type.
            filters: JSON.stringify(sanitizedParams),
          },
        },
      },
    })
      .then(
        (
          result: FetchResult<
            ExportDataToFileMutation,
            Record<string, unknown>,
            Record<string, unknown>
          >,
        ) => {
          if (result.data?.exportDataToFile?.errors?.length === 0) {
            dispatchSuccess(
              "Your CSV export is being processed and will arrive in your email shortly.",
            );
            return;
          }

          const errorMessage = result.data?.exportDataToFile?.errors[0];
          dispatchError(errorMessage || "An error occurred.");
        },
      )
      .catch(() => {
        dispatchError("An error occurred.");
      })
      .finally(() => setDisabled(false));
  }

  if (!Array.isArray(exportDataParams)) {
    return (
      <ExportCSVButton
        onClick={() => initiateExport(exportDataParams?.params)}
        disabled={disabled}
        buttonType={buttonType}
        label="Export CSV"
        buttonHeight={buttonHeight}
      />
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        buttonHeight={buttonHeight}
        iconOnly={iconOnly}
        className={cn({
          "rounded-md border border-gray-100 hover:bg-gray-25":
            buttonType === "subtle",
        })}
        disabled={disabled}
      >
        <Icon
          iconName="download_to"
          className="text-gray-700"
          size={buttonHeight === "extra-small" ? "s" : undefined}
        />
        {!iconOnly && "Export CSV"}
      </PopoverTrigger>
      <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
        <>
          {exportDataParams.map(
            ({ params, dropdownLabel, overrideExportableType }) => (
              <ActionItem
                key={exportableType.toString()}
                onClick={() => initiateExport(params, overrideExportableType)}
                disabled={disabled}
              >
                {dropdownLabel || exportableType}
              </ActionItem>
            ),
          )}
        </>
      </PopoverPanel>
    </Popover>
  );
}

export default ExportDataButton;
