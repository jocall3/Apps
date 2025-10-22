import React from "react";
import { cn } from "~/common/utilities/cn";
import { LedgerTransaction__StatusEnum } from "../../generated/dashboard/graphqlSchema";
import LedgerStatusBadge from "./LedgerStatusBadge";
import {
  DateTime,
  CopyableText,
  OverflowTip,
} from "../../common/ui-components";

interface LedgerTransactionDetailsCardProps {
  id: string;
  ledgerId: string;
  externalId?: string | null;
  status: LedgerTransaction__StatusEnum;
  ledgerablePath?: string | null;
  ledgerableId?: string | null;
  amount?: string;
  createdAt: string;
  updatedAt?: string | null;
  postedAt?: string | null;
  effectiveAt: string;
  ledgerableType?: string | null;
  description?: string | null;
  reversesLedgerTransactionId?: string | null;
  reversedByLedgerTransactionId?: string | null;
  partiallyPostsLedgerTransactionId?: string | null;
}

function EmptyLine(): JSX.Element {
  return <div className="w-28">-</div>;
}

function IdFormatted(id: string): JSX.Element {
  return <CopyableText text={id}>{id}</CopyableText>;
}

function LedgerTransactionDetailsCard({
  id,
  ledgerId,
  externalId,
  status,
  ledgerablePath,
  ledgerableId,
  amount,
  createdAt,
  updatedAt,
  postedAt,
  effectiveAt,
  ledgerableType,
  description,
  reversesLedgerTransactionId,
  reversedByLedgerTransactionId,
  partiallyPostsLedgerTransactionId,
}: LedgerTransactionDetailsCardProps) {
  const ledgerTransactionDetails = {
    ID: IdFormatted(id),
    "Ledger ID": ledgerId ?? <EmptyLine />,
    ...(externalId && { "External ID": externalId }),
    Status: <LedgerStatusBadge status={status} />,
    "Ledgerable Type": ledgerableType ?? <EmptyLine />,
    "Ledgerable ID": (ledgerablePath ? (
      <a href={ledgerablePath}>{ledgerableId}</a>
    ) : (
      ledgerableId
    )) ?? <EmptyLine />,
    ...(amount && { Amount: amount }),
    "Created At": <DateTime timestamp={createdAt} />,
    ...(postedAt && {
      "Posted At":
        status === LedgerTransaction__StatusEnum.Posted ? (
          <DateTime timestamp={postedAt} />
        ) : (
          <EmptyLine />
        ),
    }),
    ...(updatedAt && { "Updated At": <DateTime timestamp={updatedAt} /> }),
    "Effective At": <DateTime timestamp={effectiveAt} />,
    Description: (description || undefined) ?? <EmptyLine />,
    ...(reversesLedgerTransactionId && {
      "Reverses Ledger Transaction": (
        <a href={`/ledger_transactions/${reversesLedgerTransactionId}`}>
          {IdFormatted(reversesLedgerTransactionId)}
        </a>
      ),
    }),
    ...(reversedByLedgerTransactionId && {
      "Reversed By Ledger Transaction": (
        <a href={`/ledger_transactions/${reversedByLedgerTransactionId}`}>
          {IdFormatted(reversedByLedgerTransactionId)}
        </a>
      ),
    }),
    ...(partiallyPostsLedgerTransactionId && {
      "Partially Posts Ledger Transaction": (
        <a href={`/ledger_transactions/${partiallyPostsLedgerTransactionId}`}>
          {IdFormatted(partiallyPostsLedgerTransactionId)}
        </a>
      ),
    }),
  };

  return (
    <div className="rounded-md border border-alpha-black-100 bg-white px-6 py-4">
      {Object.keys(ledgerTransactionDetails).map((label) => (
        <div
          key={label}
          className="grid grid-cols-3 whitespace-nowrap py-2 text-sm"
        >
          <div className="overflow-hidden overflow-ellipsis pr-1 text-gray-600">
            {label}
          </div>
          {typeof ledgerTransactionDetails[label] === "string" ? (
            <OverflowTip
              message={ledgerTransactionDetails[label] as string}
              className="col-span-2 self-center truncate text-left"
            >
              {ledgerTransactionDetails[label]}
            </OverflowTip>
          ) : (
            <div className={cn("col-span-2 self-center text-left")}>
              {ledgerTransactionDetails[label]}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default LedgerTransactionDetailsCard;
