import React from "react";
import ReactTooltip from "react-tooltip";
import { useInternalAccountsQuery } from "../../generated/dashboard/graphqlSchema";
import { Label, Tooltip } from "../../common/ui-components";
import Stack from "../../common/ui-components/Stack/Stack";

function InternalAccountIdsList() {
  const tooltipMessage =
    "This is for your reference to find the IDs of your Internal Accounts.";
  const tooltip = (
    <>
      <Tooltip className="tooltip-holder" data-tip={tooltipMessage} />
      <ReactTooltip
        multiline
        data-place="top"
        data-type="dark"
        data-effect="float"
      />
    </>
  );

  const { data } = useInternalAccountsQuery({
    notifyOnNetworkStatusChange: true,
  });

  const internalAccounts = data?.internalAccountsUnpaginated || [];

  return (
    <Stack className="gap-4">
      <h3>
        <span className="text-base font-medium">Internal Account IDs</span>
        {tooltipMessage && tooltip}
      </h3>
      {internalAccounts.map((internalAccount) => (
        <Stack key={internalAccount.id} className="gap-8">
          <Stack className="gap-2">
            <Label className="font-medium">{internalAccount.longName}</Label>
            <span className="text-xs text-gray-600">{internalAccount.id}</span>
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}

export default InternalAccountIdsList;
