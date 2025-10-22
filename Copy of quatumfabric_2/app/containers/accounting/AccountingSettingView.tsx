import React from "react";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import { Button, ButtonClickEventTypes } from "../../../common/ui-components";
import isNewAppNav from "../../utilities/newAppNavigation";

interface AccountingSettingViewProps {
  ledgerId: string;
  vendor: string;
  canManageOrganization: boolean;
}

type Path = "accounts" | "counterparties" | "sync" | "manage";

function AccountingSettingView({
  ledgerId,
  vendor,
  canManageOrganization,
}: AccountingSettingViewProps) {
  const isNewNav = isNewAppNav();
  const newNavQueryParam = isNewNav ? "?newnav=true" : "";
  const accountingPathPrefix = isNewNav
    ? "/settings/beta/accounting/"
    : "/settings/accounting/";
  const getAccountingPath = (path: Path) =>
    `${accountingPathPrefix}${ledgerId}/${path}${newNavQueryParam}`;
  const redirectToAccountingPath = (
    path: Path,
    event: ButtonClickEventTypes,
  ) => {
    handleLinkClick(getAccountingPath(path), event);
  };

  return (
    <div>
      <div className="form-section">
        <h3>
          <span>Account Mappings</span>
          <div className="header-hint">{`Specify how you want your accounts to be synced with ${vendor} accounts`}</div>
        </h3>
        <Button
          buttonType="primary"
          onClick={(event: ButtonClickEventTypes) =>
            redirectToAccountingPath("accounts", event)
          }
        >
          Manage Accounts
        </Button>
      </div>

      <div className="form-section">
        <h3>
          <span>Counterparty Mappings</span>
          <div className="header-hint">{`Setup how you want your counterparties to be synced to ${vendor}`}</div>
        </h3>
        <Button
          buttonType="primary"
          onClick={(event: ButtonClickEventTypes) =>
            redirectToAccountingPath("counterparties", event)
          }
        >
          Manage Counterparties
        </Button>
      </div>

      <div className="form-section">
        <h3>
          <span>Sync Payment Orders</span>
          <div className="header-hint">
            Start a new sync to keep your ledger up to date
          </div>
        </h3>

        <Button
          buttonType="primary"
          onClick={(event: ButtonClickEventTypes) =>
            redirectToAccountingPath("sync", event)
          }
        >
          Review and Export
        </Button>
      </div>

      {canManageOrganization && (
        <div className="form-section">
          <h3>
            <span>Ledger Settings</span>
            <div className="header-hint">{`${vendor} Integration Settings`}</div>
          </h3>

          <Button
            buttonType="primary"
            onClick={(event: ButtonClickEventTypes) =>
              redirectToAccountingPath("manage", event)
            }
          >
            Manage Settings
          </Button>
        </div>
      )}
    </div>
  );
}

export default AccountingSettingView;
