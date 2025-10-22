import isEmpty from "lodash/isEmpty";
import React from "react";
import { LedgerEntity } from "../LedgerEntitiesContainer";
import { MTContainer } from "../../../common/ui-components";

interface AccountingEntitiesViewProps {
  ledgerEntities: LedgerEntity[];
}

interface AccountingKeysTableProps {
  keys: LedgerEntity[];
}

function AccountingKeysTable({ keys }: AccountingKeysTableProps) {
  return (
    <MTContainer>
      <div className="flex flex-col">
        <div className="index-table table w-full">
          <div className="table-body">
            {keys.map(({ id, data: { name } }) => (
              <div key={id} className="index-table-row">
                <div className="table-entry table-entry-allow-overflow table-entry-accounting-wide flex flex-col">
                  <div className="flex-grow">{name}</div>
                </div>
                <div className="table-entry table-entry-allow-overflow table-entry-accounting-wide flex flex-col">
                  <div className="flex-grow">{id}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MTContainer>
  );
}

function AccountingEntitiesView({
  ledgerEntities,
}: AccountingEntitiesViewProps) {
  return (
    <div>
      {!isEmpty(ledgerEntities) && (
        <AccountingKeysTable keys={ledgerEntities} />
      )}
    </div>
  );
}

export default AccountingEntitiesView;
