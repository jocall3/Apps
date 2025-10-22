import React from "react";
import { Label, ConfirmModal } from "../../../common/ui-components";
import {
  CustomEmailDomain,
  DnsRecord,
} from "../../../generated/dashboard/graphqlSchema";
import DnsCard from "./DnsCard";

interface CustomEmailDomainModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  customEmailDomain: CustomEmailDomain | null;
}

function CustomEmailDomainModal({
  isOpen,
  handleModalClose,
  customEmailDomain,
}: CustomEmailDomainModalProps) {
  return (
    <ConfirmModal
      title={`DNS records - ${customEmailDomain?.domain ?? ""}`}
      isOpen={isOpen}
      setIsOpen={handleModalClose}
      onConfirm={handleModalClose}
      confirmText="Done"
      bodyClassName="max-h-96 overflow-y-scroll"
    >
      <div>
        <div>
          <Label className="mb-4 font-bold">
            Add the following records to your DNS settings
            <a href="https://docs.moderntreasury.com/docs/custom-email-domains#2-upload-dns-records-to-your-domain-provider">
              &nbsp; Learn more.
            </a>
          </Label>
        </div>
      </div>
      {customEmailDomain?.customerDnsRecords.map((dnsRecord: DnsRecord) => (
        <DnsCard dnsRecord={dnsRecord} />
      ))}
    </ConfirmModal>
  );
}

export default CustomEmailDomainModal;
