import React from "react";
import { ExpandableCard, CopyableText } from "../../../common/ui-components";
import { DnsRecord } from "../../../generated/dashboard/graphqlSchema";

interface DnsCardProps {
  dnsRecord: DnsRecord;
}

function DnsCard({ dnsRecord }: DnsCardProps) {
  const card = (
    <ExpandableCard heading="DNS Record" className="mt-4 bg-gray-25">
      <div className="flex flex-row px-4 py-2">
        <p className="w-12 text-gray-500">Type:</p>
        <div className=" flex flex-row">{dnsRecord.type}</div>
      </div>
      <div className="flex flex-row px-4 py-2">
        <p className="w-12 text-gray-500">Name:</p>
        <div className="flex flex-row">
          {dnsRecord.name} <CopyableText text={dnsRecord.name} />
        </div>
      </div>
      <div className="flex flex-row px-4 py-2">
        <p className="w-12 text-gray-500">Value:</p>
        <div className="flex flex-row">
          {dnsRecord.value} <CopyableText text={dnsRecord.value} />
        </div>
      </div>
    </ExpandableCard>
  );
  return card;
}

export default DnsCard;
