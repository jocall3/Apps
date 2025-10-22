import React from "react";
import {
  FileTransferDetailsViewQuery,
  useFileTransferDetailsViewQuery,
} from "../../generated/dashboard/graphqlSchema";
import {
  CopyableText,
  DateTime,
  Icon,
  KeyValueTable,
  KeyValueTableSkeletonLoader,
} from "../../common/ui-components";

const MAPPING = {
  id: "ID",
  fileName: "File Name",
  filePath: "Full Path",
  direction: "Direction",
  transferredAt: "Transferred At",
  fileCreatedAt: "Created At",
  processed: "Uploaded Successfully",
  batchType: "Batch Type",
  vendorName: "Vendor",
};

interface FileTransferDetailsViewProps {
  fileTransferId: string;
}

function formatFileTransfer(
  fileTransferData: FileTransferDetailsViewQuery["fileTransfer"],
): Record<string, unknown> {
  return {
    ...fileTransferData,
    fileCreatedAt: fileTransferData.fileCreatedAt ? (
      <DateTime timestamp={fileTransferData.fileCreatedAt} />
    ) : null,
    transferredAt: fileTransferData.transferredAt ? (
      <DateTime timestamp={fileTransferData.transferredAt} />
    ) : null,
    processed: fileTransferData.processed ? (
      <Icon
        iconName="checkmark_circle"
        color="currentColor"
        className="text-green-500"
      />
    ) : (
      <Icon
        iconName="remove_circle"
        color="currentColor"
        className="text-yellow-300"
      />
    ),
    // do the copyable text ourselves, otherwise KeyValueTable will render as a link
    fileName: (
      <CopyableText text={fileTransferData.fileName}>
        {fileTransferData.fileName}
      </CopyableText>
    ),
  };
}

function FileTransferDetailsView({
  fileTransferId,
}: FileTransferDetailsViewProps) {
  const { loading, data, error } = useFileTransferDetailsViewQuery({
    variables: { fileTransferId },
  });
  const fileTransfer = data?.fileTransfer;
  if (error) {
    return null;
  }
  return loading || !fileTransfer ? (
    <div className="mt-4">
      <KeyValueTableSkeletonLoader dataMapping={MAPPING} />
    </div>
  ) : (
    <KeyValueTable
      key={fileTransferId}
      data={formatFileTransfer(fileTransfer)}
      dataMapping={MAPPING}
      copyableData={["id", "filePath"]}
    />
  );
}

export default FileTransferDetailsView;
