import React from "react";
import { PageHeader } from "../../../../common/ui-components";
import {
  useOperationsConnectionCreateInternalAccountQuery,
  useOperationsCreateInternalAccountMutation,
} from "../../../../generated/dashboard/graphqlSchema";
import {
  InternalAccountFormValues,
  newAccountDetailInputs,
  newRoutingDetailInputs,
} from "../internal_accounts/details/form/FormValues";
import InternalAccountForm from "../internal_accounts/details/form/InternalAccountForm";
import { useDispatchContext } from "../../../MessageProvider";

interface CreatenInternalAccountProps {
  match: {
    params: {
      connectionId: string;
    };
  };
}

function CreateInternalAccount({
  match: {
    params: { connectionId },
  },
}: CreatenInternalAccountProps) {
  const [createInternalAccount] = useOperationsCreateInternalAccountMutation();
  const { dispatchError } = useDispatchContext();

  const { data, loading } = useOperationsConnectionCreateInternalAccountQuery({
    variables: { id: connectionId },
  });

  const connection = data?.connection;

  let content;

  if (!connection || loading) {
    content = null;
  } else {
    const handleSubmit = (formData: InternalAccountFormValues) => {
      const accountDetails = newAccountDetailInputs(formData.accountDetails);
      const routingDetails = newRoutingDetailInputs(
        [],
        formData.routingDetails,
      );

      return createInternalAccount({
        variables: {
          input: {
            connectionId,
            name: formData.name,
            partyName: formData.partyName,
            currency: formData.currency,
            partyAddress: formData.partyAddress,
            accountDetails,
            routingDetails,
          },
        },
      })
        .then((response) => {
          const { errors = [], internalAccount } =
            response.data?.operationsCreateInternalAccount || {};

          if (errors.length) {
            dispatchError(errors.toString());
          } else if (internalAccount) {
            window.location.href = `/operations/internal_accounts/${internalAccount.id}`;
          }
        })
        .catch((error: Error) => {
          const errorMsg =
            error.message || "Sorry, could not create the Internal Account";
          dispatchError(errorMsg);
        });
    };

    content = (
      <InternalAccountForm
        onSubmit={handleSubmit}
        connectionName={connection.nickname || connectionId}
        bankName={connection.vendor?.name}
      />
    );
  }

  return (
    <PageHeader
      loading={loading}
      crumbs={[
        {
          name: "Operations",
          path: "/operations",
        },
        {
          name: "Connections",
          path: "/operations/connections",
        },
        {
          name: connection?.nickname || connection?.entity || connectionId,
          path: `/operations/connections/${connectionId}`,
        },
      ]}
      title="Create Internal Account"
    >
      {content}
    </PageHeader>
  );
}

export default CreateInternalAccount;
