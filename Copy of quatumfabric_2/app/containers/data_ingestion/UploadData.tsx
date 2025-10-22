import { Formik, FormikProps } from "formik";
import React from "react";
import * as Yup from "yup";
import ReactTooltip from "react-tooltip";
import { Button } from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import { MappingResourceEnum } from "~/generated/dashboard/graphqlSchema";
import UploadDataForm, { UploadDataFormValues } from "./UploadDataForm";
import UploadDataPreview from "./UploadDataPreview";
import { DataIngestionStepsEnum } from "./utilities";
import { parse } from "~/common/utilities/queryString";

function UploadData({
  setStep,
  account,
  dataType,
  setAccount,
  csvHeaders,
  setCsvHeaders,
  setCsvData,
  csvData,
  setDataType,
  csvFile,
  setCsvFile,
  setColumnMappings,
  setAiMappings,
}: {
  setStep: (step: DataIngestionStepsEnum) => void;
  csvHeaders: string[] | undefined | null;
  csvData: Array<Record<string, string>> | undefined | null;
  setCsvHeaders: (headers: string[] | null) => void;
  setCsvData: (csvDate: Array<Record<string, string>> | null) => void;
  setCsvFile: (csvFile: File) => void;
  csvFile: File | undefined;
  account: string | undefined;
  dataType: MappingResourceEnum | undefined;
  setAccount: (account?: string) => void;
  setDataType: (dataType?: MappingResourceEnum) => void;
  setColumnMappings: (
    columnMappings: Record<string, string> | undefined,
  ) => void;
  setAiMappings: (aiMappings: Record<string, string>) => void;
}) {
  const { internalAccountId: initialInternalAccountId } = parse(
    window.location.search,
  );

  const validate = Yup.object({
    account: Yup.string().required("Selecting an account is required"),
    dataType: Yup.string().required("Selecting a Data Type is required"),
    csvHeaders: Yup.array().required("Uploading a file is required"),
  });
  const handleLinkClick = useHandleLinkClick();
  const handleSubmit = (values: UploadDataFormValues) => {
    setAccount(values.account);
    if (dataType !== values.dataType) {
      setColumnMappings(undefined);
      setAiMappings({});
    }
    setDataType(values.dataType);
    setCsvHeaders(values.csvHeaders || null);
    setCsvData(values.csvData || null);
    if (values.csvFile !== undefined) {
      setCsvFile(values.csvFile);
    }
    setStep(DataIngestionStepsEnum.MapColumns);
  };
  return (
    <div>
      <Formik
        initialValues={{
          account: account || (initialInternalAccountId as string | undefined),
          dataType,
          csvFile,
          csvHeaders,
          csvData,
        }}
        onSubmit={handleSubmit}
        validationSchema={validate}
        validateOnMount
      >
        {({ values, isValid }: FormikProps<UploadDataFormValues>) => (
          <PageHeader
            title="Upload Reconciliation Data"
            hideBreadCrumbs
            action={
              <div className="grid grid-flow-col gap-6">
                <Button
                  buttonType="link"
                  onClick={(e) => handleLinkClick("/", e)}
                >
                  Exit
                </Button>
                <div data-tip="All fields must be completed before continuing.">
                  <Button
                    buttonType="primary"
                    disabled={!isValid}
                    onClick={() => {
                      handleSubmit(values);
                    }}
                    isSubmit
                  >
                    Continue
                  </Button>
                </div>
                {!isValid && <ReactTooltip place="left" delayShow={200} />}
              </div>
            }
            contentClassName="!p-0"
          >
            <div className="flex">
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto bg-white p-6">
                <UploadDataForm
                  values={values}
                  setColumnMappings={setColumnMappings}
                  setAiMappings={setAiMappings}
                />
              </div>
              <div className="h-[calc(100vh-114px)] w-1/2 overflow-auto border-l border-gray-100 p-6">
                <UploadDataPreview values={values} />
              </div>
            </div>
          </PageHeader>
        )}
      </Formik>
    </div>
  );
}

export default UploadData;
