import React, { useState } from "react";
import { IndexTable, PaginationRow2 } from "~/common/ui-components";
import { DataRow } from "~/common/ui-components/IndexTable/IndexTable";
import { INITIAL_PAGINATION } from "~/app/components/EntityTableView";
import { UploadDataFormValues } from "./UploadDataForm";

function UploadDataPreview({ values }: { values: UploadDataFormValues }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(INITIAL_PAGINATION.perPage);

  function arrayToObject(arr: string[]): Record<string, string> {
    return arr.reduce((obj, item) => ({ ...obj, [item]: item }), {});
  }

  return values.csvData != null && values.csvHeaders != null ? (
    <div className="flex flex-col gap-y-2 pl-4">
      <IndexTable
        data={
          values.csvData.slice(
            perPage * (page - 1),
            page * perPage,
          ) as DataRow[]
        }
        dataMapping={arrayToObject(values.csvHeaders)}
        scrollX
      />
      <PaginationRow2
        page={page}
        onClick={setPage}
        onPerPageClick={setPerPage}
        pageLowerBound={
          perPage * (page - 1) + (values.csvData.length > 0 ? 1 : 0)
        }
        pageUpperBound={Math.min(values.csvData.length, page * perPage)}
        hasPrevPage={page !== 1}
        hasNextPage={page * perPage < values.csvData.length}
      />
    </div>
  ) : (
    <div className="flex h-full flex-col items-center justify-center text-center text-base text-gray-500">
      Upload data to preview
    </div>
  );
}

export default UploadDataPreview;
