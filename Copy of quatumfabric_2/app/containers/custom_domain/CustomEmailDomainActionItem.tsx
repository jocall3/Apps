import React from "react";
import ActionItem from "../../../common/ui-components/ActionItem/ActionItem";
import {
  CustomDomain__VerificationStatusEnum,
  CustomEmailDomain,
} from "../../../generated/dashboard/graphqlSchema";

interface CustomEmailDomainActionItemProps {
  customEmailDomain: CustomEmailDomain;
  showDnsRecordOnClickFunc: () => void;
  deleteCustomEmailDomainOnClickFunc: () => void;
  setAsDefaultOnClickFunc: () => void;
  sendTestEmailFunc: () => void;
}

export const MT_MAIL_DOMAIN_ID = "mt-default-domain";

function CustomEmailDomainActionItem({
  customEmailDomain,
  showDnsRecordOnClickFunc,
  deleteCustomEmailDomainOnClickFunc,
  setAsDefaultOnClickFunc,
  sendTestEmailFunc,
}: CustomEmailDomainActionItemProps) {
  const isShowDnsRecordActionItemDisabled =
    (customEmailDomain.verificationStatus !==
      CustomDomain__VerificationStatusEnum.Verified &&
      customEmailDomain.verificationStatus !==
        CustomDomain__VerificationStatusEnum.Verifying) ||
    customEmailDomain.id === MT_MAIL_DOMAIN_ID;

  const isSetAsDefaultActionItemDisabled =
    customEmailDomain.default ||
    customEmailDomain.verificationStatus !==
      CustomDomain__VerificationStatusEnum.Verified;

  const showDnsRecordActionItem = (
    <ActionItem
      onClick={showDnsRecordOnClickFunc}
      disabled={isShowDnsRecordActionItemDisabled}
    >
      <div>DNS Verification records</div>
    </ActionItem>
  );
  const deleteActionItem = (
    <ActionItem
      onClick={deleteCustomEmailDomainOnClickFunc}
      disabled={customEmailDomain.id === MT_MAIL_DOMAIN_ID}
    >
      <div className="text-red-500">Delete</div>
    </ActionItem>
  );

  const setAsDefaultActionItem = (
    <ActionItem
      onClick={setAsDefaultOnClickFunc}
      disabled={isSetAsDefaultActionItemDisabled}
    >
      <div>Set as default</div>
    </ActionItem>
  );

  const sendTestEmailActionItem = (
    <ActionItem
      onClick={sendTestEmailFunc}
      disabled={customEmailDomain.id === MT_MAIL_DOMAIN_ID}
    >
      <div>Send Test Email</div>
    </ActionItem>
  );

  const actionItem = (
    <div className="flex flex-col">
      {setAsDefaultActionItem}
      {showDnsRecordActionItem}
      {sendTestEmailActionItem}
      {deleteActionItem}
    </div>
  );

  return actionItem;
}

export default CustomEmailDomainActionItem;
