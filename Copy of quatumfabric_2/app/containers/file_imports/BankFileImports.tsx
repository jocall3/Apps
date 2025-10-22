import React, { useState } from "react";
import ReactTooltip from "react-tooltip";
import {
  DateTime,
  IndexTable,
  SelectField,
  Tooltip,
} from "../../../common/ui-components";

import DocumentUploadContainer from "../DocumentUploadContainer";
import {
  useConnectionsViewQuery,
  useDocumentableDocumentsQuery,
} from "../../../generated/dashboard/graphqlSchema";

function BAI2UploadForm(): React.JSX.Element {
  const { data: documentsData, refetch: refetchDocuments } =
    useDocumentableDocumentsQuery({
      variables: {
        documentableType: "Connection",
      },
      skip: false,
    });

  const { loading: loadingConnections, data: connectionsData } =
    useConnectionsViewQuery({
      skip: false,
    });

  const [connectionId, setConnectionId] = useState<string>();

  const DOCUMENT_DATA_MAPPING = {
    id: "ID",
    filename: "Name",
    nickname: "Bank Connection",
    type: "File Type",
    createdAt: "Created",
  };

  const DOCUMENT_TYPE_OPTIONS = [
    { label: "Prior-Day BAI2 File", value: "bai2_previous_day" },
    { label: "Intraday BAI2 File", value: "bai2_intraday" },
  ];

  const connectionSelectOptions = connectionsData?.connections.nodes
    .filter((connection) => connection.canCustomerUploadFiles)
    .map((connection) => ({
      label: connection.nickname || connection.vendor?.name,
      value: connection.id,
    }));

  return (
    <>
      <div className="black rounded-md border border-gray-100 bg-background-default">
        <div className="flex h-full w-full flex-col">
          <div className="my-4 flex flex-wrap items-center justify-between">
            <div className="w-full items-center bg-background-default pl-6 mint-lg:w-1/2">
              Upload New File
              {connectionSelectOptions?.length === 0 && (
                <>
                  <ReactTooltip
                    multiline
                    id="csv"
                    data-place="top"
                    data-type="dark"
                    data-effect="float"
                  />
                  <Tooltip
                    className="ml-1"
                    data-for="csv"
                    data-tip="Please contact support to enable file importing for your connections"
                  />
                </>
              )}
              <div className="w-1/2 pt-6">
                {!loadingConnections && (
                  <SelectField
                    placeholder="Select a bank connection..."
                    options={connectionSelectOptions}
                    selectValue={connectionId}
                    handleChange={(value: string) => {
                      setConnectionId(value);
                    }}
                    name="select connection field"
                  />
                )}
              </div>
            </div>
          </div>

          {connectionId && (
            <div className="px-4">
              <DocumentUploadContainer
                documentable_type="Connection"
                documentable_id={connectionId}
                enableShowDeletedCheckbox={false}
                enableDeleteAction={false}
                enableDownloadOnClick={false}
                hideIndexTable
                documentTypeOptions={DOCUMENT_TYPE_OPTIONS}
                categoryLabel="File Type"
                createDocumentLabel="Import Files"
                onPendingDocumentChange={() => {
                  void refetchDocuments();
                }}
              />
            </div>
          )}
        </div>
      </div>
      <div className="black rounded-md border border-gray-100 bg-background-default">
        <div className="flex h-full w-full flex-col">
          <div className="my-4 flex flex-wrap items-center justify-between">
            <div className="w-full items-center bg-background-default pl-6 mint-lg:w-1/2">
              Uploaded Files
            </div>
          </div>

          {connectionsData && documentsData && (
            <IndexTable
              className="documents-table"
              dataMapping={DOCUMENT_DATA_MAPPING}
              data={documentsData.documents.map((doc) => {
                const matchedConnection =
                  connectionsData.connections.nodes.find(
                    (connection) => connection.id === doc.documentableId,
                  );

                return {
                  ...doc,
                  createdAt: doc.createdAt ? (
                    <DateTime timestamp={doc.createdAt} />
                  ) : null,
                  nickname:
                    matchedConnection?.nickname ||
                    matchedConnection?.vendor?.name,
                };
              })}
              inCard
            />
          )}
        </div>
      </div>
    </>
  );
}

export default BAI2UploadForm;
