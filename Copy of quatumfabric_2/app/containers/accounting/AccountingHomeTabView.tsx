import React, { Dispatch, useEffect, useMemo, useState } from "react";
import { AnyAction } from "redux";
import { connect, useDispatch, useSelector } from "react-redux";
import isEmpty from "lodash/isEmpty";
import { loadLedgerEntities } from "../../actions";
import { Tabs } from "../../../common/ui-components";
import { parse } from "../../../common/utilities/queryString";
import { LedgerEntities, LedgerEntity } from "../LedgerEntitiesContainer";
import AccountingSettingView from "./AccountingSettingView";
import AccountingEntitiesView from "./AccountingEntitiesView";
import { Accounting__LedgerSyncEnum } from "../../../generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../../MessageProvider";

const SETTINGS = "Settings";
const CATEGORY_IDS = "Category Ids";
const CLASS_IDS = "Class Ids";

const initialTab = (): string | null => {
  const { tab } = parse(window.location.search);
  if (typeof tab !== "string") return null;

  const knownTab = [SETTINGS, CATEGORY_IDS, CLASS_IDS].includes(tab);
  return knownTab ? tab : null;
};

interface AccountingHomeTabViewProps {
  ledgerId: string;
  vendor: string;
  canManageOrganization: boolean;
}

function AccountingHomeTabView({
  ledgerId,
  vendor,
  canManageOrganization,
}: AccountingHomeTabViewProps) {
  const dispatch: Dispatch<AnyAction> = useDispatch();
  const [selectedTab, setSelectedTab] = useState<string>(
    initialTab() || SETTINGS,
  );

  const { dispatchError } = useDispatchContext();
  const { ledgerEntities } = useSelector(
    (state: { ledgerEntities: LedgerEntities }) => ({
      ledgerEntities: state.ledgerEntities,
    }),
  );
  useEffect(() => {
    dispatch(
      loadLedgerEntities(
        {
          ledger_sync_type: [
            Accounting__LedgerSyncEnum.Account,
            Accounting__LedgerSyncEnum.LedgerClass,
          ],
        },
        null,
        dispatchError,
      ),
    );
  }, [dispatch, dispatchError]);

  const { accounts, accountClasses } = useMemo(() => {
    if (isEmpty(ledgerEntities)) {
      return { accountCategories: [], accountClasses: [] };
    }

    const entities = ledgerEntities.allIds.map(
      (id: string) => ledgerEntities.byId[id],
    );
    return {
      accounts: entities.filter(
        (entity: LedgerEntity) =>
          entity.ledger_sync_type === Accounting__LedgerSyncEnum.Account,
      ),
      accountClasses: entities.filter(
        (entity: LedgerEntity) =>
          entity.ledger_sync_type === Accounting__LedgerSyncEnum.LedgerClass,
      ),
    };
  }, [ledgerEntities]);

  const handleTabChange = (tab: string) => {
    setSelectedTab(tab);
  };

  function renderTab() {
    switch (selectedTab) {
      case SETTINGS:
        return (
          <AccountingSettingView
            ledgerId={ledgerId}
            vendor={vendor}
            canManageOrganization={canManageOrganization}
          />
        );
      case CATEGORY_IDS:
        return accounts && <AccountingEntitiesView ledgerEntities={accounts} />;
      case CLASS_IDS:
        return (
          accountClasses && (
            <AccountingEntitiesView ledgerEntities={accountClasses} />
          )
        );
      default:
        return null;
    }
  }

  return (
    <div className="outer-mt-container">
      <Tabs
        selected={selectedTab}
        onClick={handleTabChange}
        tabs={{
          [SETTINGS]: "Settings",
          ...(!isEmpty(accounts) ? { [CATEGORY_IDS]: "Category Ids" } : {}),
          ...(!isEmpty(accountClasses) ? { [CLASS_IDS]: "Class Ids" } : {}),
        }}
      />
      <div className="pt-5">{renderTab()}</div>
    </div>
  );
}
export default connect(null, { loadLedgerEntities })(AccountingHomeTabView);
