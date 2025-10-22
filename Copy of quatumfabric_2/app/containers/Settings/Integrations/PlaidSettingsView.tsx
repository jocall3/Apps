import React, { useState } from "react";
import { ClipLoader } from "react-spinners";
import ReduxCheckbox from "../../../../common/deprecated_redux/ReduxCheckbox";
import {
  Button,
  FieldGroup,
  Label,
  PageHeader,
} from "../../../../common/ui-components";
import requestApi from "../../../../common/utilities/requestApi";
import {
  useCurrentOrganizationQuery,
  CurrentOrganizationQuery,
} from "../../../../generated/dashboard/graphqlSchema";
import SomethingWentWrong from "../../../../errors/components/SomethingWentWrong";
import { useDispatchContext } from "../../../MessageProvider";

type SettingsContainerProps = {
  organizationData: CurrentOrganizationQuery;
};

function PlaidSettingsView({ organizationData }: SettingsContainerProps) {
  const canEditOrganization = organizationData.currentOrganization.canEdit;
  const [state, setState] = useState(organizationData.currentOrganization);
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  function onCheckboxChange(e: React.ChangeEvent<HTMLInputElement>) {
    setState({
      ...state,
      [e.currentTarget.name]: !state[e.currentTarget.name],
    });
  }

  function submitForm(
    e: React.MouseEvent | React.KeyboardEvent,
    data: Record<string, string | boolean | Record<string, boolean>>,
  ) {
    e.preventDefault();

    const method = "PATCH";
    const action = `/organizations/${state.id}`;

    requestApi(action, null, method, data)
      .json(() => {
        dispatchSuccess("Plaid Settings updated!");
      })
      .catch((error: Error) => {
        try {
          dispatchError(error.message);
        } catch {
          dispatchError(
            "Sorry but we couldn't save this organization data. Please check for anything that is invalid",
          );
        }
      });
  }
  function submitPlaidSettings(e: React.MouseEvent | React.KeyboardEvent) {
    const data = {
      nsf_protection_enabled: state.nsfProtectionEnabled,
      nsf_protection_fallback_enabled: state.nsfProtectionFallbackEnabled,
      plaid_identity_enabled: state.plaidIdentityEnabled,
    };

    submitForm(e, data);
  }

  return (
    <PageHeader hideBreadCrumbs title="Plaid Settings">
      <div className="mt-container">
        <form className="form-create">
          <div className="form-section">
            <FieldGroup direction="left-to-right">
              <ReduxCheckbox
                id="nsfProtectionEnabled"
                name="nsfProtectionEnabled"
                input={{
                  onChange: onCheckboxChange,
                  checked: state.nsfProtectionEnabled,
                }}
                disabled={!canEditOrganization}
              />
              <Label
                id="nsfProtectionEnabledLabel"
                helpText="This enables NSF Protection for your payment orders with external accounts connected through Plaid.<br />
                              You can choose on each payment order whether to protect against NSFs."
              >
                Enable Non-Sufficient Funds Protection Feature
              </Label>
            </FieldGroup>
            <FieldGroup direction="left-to-right">
              <ReduxCheckbox
                id="nsfProtectionFallbackEnabled"
                name="nsfProtectionFallbackEnabled"
                input={{
                  onChange: onCheckboxChange,
                  checked: state.nsfProtectionFallbackEnabled,
                }}
                disabled={!canEditOrganization}
              />
              <Label
                id="nsfProtectionFallbackEnabledLabel"
                helpText="Plaid may fail to pull a balance for a connected account. By default, Modern Treasury will not try the payment now, and will instead try again at the next cutoff. <br />However, if you would like to proceed and do the ACH debit anyway, you can check this box."
              >
                When Plaid fails to pull a balance, initiate ACH debits
              </Label>
            </FieldGroup>
            <FieldGroup direction="left-to-right">
              <ReduxCheckbox
                id="plaidIdentityEnabled"
                name="plaidIdentityEnabled"
                input={{
                  onChange: onCheckboxChange,
                  checked: state.plaidIdentityEnabled,
                }}
                disabled={!canEditOrganization}
              />
              <Label id="plaidIdentityEnabledLabel">
                Enable Plaid Identity when creating external accounts with
                processor tokens
              </Label>
            </FieldGroup>
          </div>
          <div className="form-section">
            <Button
              disabled={!canEditOrganization}
              buttonType="primary"
              onClick={submitPlaidSettings}
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </PageHeader>
  );
}

function FetchPlaidSettingsView(props) {
  const {
    data: fetchData,
    loading,
    error: fetchError,
  } = useCurrentOrganizationQuery();

  if (loading || !fetchData) {
    return <ClipLoader />;
  }

  if (fetchError) {
    return <SomethingWentWrong />;
  }
  return <PlaidSettingsView {...props} organizationData={fetchData} />;
}

export default FetchPlaidSettingsView;
