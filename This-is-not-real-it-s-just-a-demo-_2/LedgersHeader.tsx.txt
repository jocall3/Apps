import React from "react";
import { LedgerFragment } from "../../generated/dashboard/graphqlSchema";
import {
  Icon,
  LoadingLine,
  Tabs,
  ActionItem,
  ButtonClickEventTypes,
} from "../../common/ui-components";
import {
  PopoverPanel,
  PopoverTrigger,
  Popover,
} from "../../common/ui-components/Popover/Popover";
import { handleLinkClick } from "../../common/utilities/handleLinkClick";
import { Link } from "~/common/ui-components/Link/Link";

export const TRANSACTION_TAB = "transactions";
export const ACCOUNTS_TAB = "accounts";
export const ENTRIES_TAB = "entries";
export const ACCOUNT_CATEGORIES_TAB = "categories";
export const SETTLEMENTS_TAB = "settlements";
export const LEDGERABLE_EVENTS_TAB = "ledgerable_events";

type LedgerViewQueryLedgerType = LedgerFragment | null | undefined;

type TabEntity =
  | "LedgerAccount"
  | "LedgerAccountCategory"
  | "LedgerEntry"
  | "LedgerableEvent"
  | "LedgerTransaction"
  | "LedgerAccountSettlement";

interface LedgersHeaderProps {
  onTabChange?: (tab: string, event: ButtonClickEventTypes) => void;
  selectedTab?: string;
  ledger?: LedgerViewQueryLedgerType;
  entityId?: string;
  entityType?: TabEntity;
  ledgerTransactionStatus?: string;
  canUpdateLedgerAccounts?: boolean;
  canUpdateLedgerTransactions?: boolean;
  canUpdateLedgerAccountCategories?: boolean;
  canUpdateLedgerAccountSettlements?: boolean;
  discarded?: boolean;
  skipActions?: boolean;
}

interface LedgersHeaderSkeletonLoaderProps {
  onTabChange?: (tab: string, event: ButtonClickEventTypes) => void;
  selectedTab?: string;
  entityId?: string;
  entityType?: TabEntity;
}

interface CreateEntitiesDropdownProps {
  canUpdateLedgerAccounts: boolean;
  canUpdateLedgerTransactions: boolean;
  canUpdateLedgerAccountCategories: boolean;
  canUpdateLedgerAccountSettlements: boolean;
  ledgerId: string;
}

const displayName = (entityType: string): string => {
  switch (entityType) {
    case "LedgerAccount":
      return "Ledger Account";
    case "LedgerAccountCategory":
      return "Ledger Account Category";
    case "LedgerEntry":
      return "Ledger Entry";
    case "LedgerableEvent":
      return "Ledgerable Event";
    case "LedgerTransaction":
      return "Ledger Transaction";
    case "LedgerAccountSettlement":
      return "Ledger Account Settlement";
    default:
      return "";
  }
};

function LedgersHeaderSkeletonLoader({
  onTabChange,
  selectedTab,
  entityId,
  entityType,
}: LedgersHeaderSkeletonLoaderProps) {
  return (
    <div className="flex flex-col">
      <div className="mb-5 flex pb-5">
        <span className="text-lg">
          <a className="text-lg text-blue-600 no-underline" href="/ledgers">
            Ledgers
          </a>
        </span>
        <div className="flex self-center px-1">
          <Icon
            iconName="forward_slash"
            color="currentColor"
            className="text-gray-400"
          />
        </div>
        <div className="flex w-1/6">
          <LoadingLine noHeight />
        </div>
        {entityId && (
          <>
            <div className="flex self-center px-1">
              <Icon
                iconName="forward_slash"
                color="currentColor"
                className="text-gray-400"
              />
            </div>
            <span className="max-w-xs overflow-hidden overflow-ellipsis whitespace-nowrap text-lg font-medium mint-lg:max-w-md">
              {displayName(entityType || "")}
            </span>
          </>
        )}
      </div>
      {!entityId && (
        <div className="flex w-full pb-6">
          <Tabs
            selected={selectedTab || ""}
            onClick={
              onTabChange as (tab: string, event: ButtonClickEventTypes) => void
            }
            tabs={{
              [ACCOUNTS_TAB]: "Accounts",
              [TRANSACTION_TAB]: "Transactions",
              [ENTRIES_TAB]: "Entries",
              [ACCOUNT_CATEGORIES_TAB]: "Categories",
              [SETTLEMENTS_TAB]: "Settlements",
              [LEDGERABLE_EVENTS_TAB]: "Ledgerable Events",
            }}
          />
        </div>
      )}
    </div>
  );
}

function CreateEntitiesDropdown({
  canUpdateLedgerAccounts,
  canUpdateLedgerTransactions,
  canUpdateLedgerAccountCategories,
  canUpdateLedgerAccountSettlements,
  ledgerId,
}: CreateEntitiesDropdownProps) {
  const disableActionsButton = !(
    canUpdateLedgerAccounts ||
    canUpdateLedgerTransactions ||
    canUpdateLedgerAccountCategories ||
    canUpdateLedgerAccountSettlements
  );

  return (
    <Popover>
      <PopoverTrigger buttonType="primary" disabled={disableActionsButton}>
        <span id="Actions">Actions</span>
        <Icon
          iconName="chevron_down"
          color="currentColor"
          className="text-white"
        />
      </PopoverTrigger>
      <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
        {canUpdateLedgerAccounts && (
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick(
                `/ledgers/${ledgerId}/ledger_accounts/new`,
                event,
              );
            }}
          >
            <div id="create-ledger-account">Create Account</div>
          </ActionItem>
        )}
        {canUpdateLedgerTransactions && (
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick(
                `/ledgers/${ledgerId}/ledger_transactions/new`,
                event,
              );
            }}
          >
            <div id="create-ledger-transaction">Create Transaction</div>
          </ActionItem>
        )}
        {canUpdateLedgerAccountCategories && (
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick(
                `/ledgers/${ledgerId}/ledger_account_categories/new`,
                event,
              );
            }}
          >
            <div id="create-ledger-account-category">Create Category</div>
          </ActionItem>
        )}
        {canUpdateLedgerAccountSettlements && (
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick(
                `/ledgers/${ledgerId}/ledger_account_settlements/new`,
                event,
              );
            }}
          >
            <div id="create-ledger-account-settlement">Create Settlement</div>
          </ActionItem>
        )}
      </PopoverPanel>
    </Popover>
  );
}

function LedgersHeader({
  onTabChange,
  selectedTab,
  ledger,
  entityType,
  entityId,
  ledgerTransactionStatus,
  canUpdateLedgerAccounts = false,
  canUpdateLedgerTransactions = false,
  canUpdateLedgerAccountCategories = false,
  canUpdateLedgerAccountSettlements = false,
  discarded,
  skipActions = false,
}: LedgersHeaderProps) {
  if (!ledger) {
    return (
      <LedgersHeaderSkeletonLoader
        selectedTab={selectedTab}
        onTabChange={onTabChange}
        entityId={entityId}
      />
    );
  }

  return (
    <div className="flex flex-col">
      <div className="flex pb-8">
        <div className="flex w-full justify-between">
          <div className="flex w-full flex-wrap">
            <span className="text-lg">
              <Link to="/ledgers">Ledgers</Link>
            </span>
            {ledger && (
              <>
                <div className="flex self-center px-1">
                  <Icon
                    iconName="forward_slash"
                    color="currentColor"
                    className="text-gray-400"
                  />
                </div>
                {!entityId && (
                  <div className="flex">
                    <span className="max-w-xs overflow-hidden overflow-ellipsis whitespace-nowrap text-lg font-medium mint-lg:max-w-md">
                      {ledger.name || "Ledger"}
                    </span>
                  </div>
                )}
                {entityId && (
                  <>
                    <div className="flex">
                      <a
                        className="max-w-xs overflow-hidden overflow-ellipsis whitespace-nowrap text-lg text-blue-600 no-underline mint-lg:max-w-md"
                        href={`/ledgers/${ledger.id}`}
                      >
                        {ledger.name}
                      </a>
                    </div>
                    <div className="flex self-center px-1">
                      <Icon
                        iconName="forward_slash"
                        color="currentColor"
                        className="text-gray-400"
                      />
                    </div>
                    <span className="max-w-xs overflow-hidden overflow-ellipsis whitespace-nowrap text-lg font-medium mint-lg:max-w-md">
                      {displayName(entityType || "")}
                    </span>
                    {discarded && (
                      <div className="ml-3 max-w-max self-center rounded-sm bg-gray-100 p-1 text-base text-gray-800">
                        Deleted
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
          {!entityId && !skipActions && (
            <CreateEntitiesDropdown
              canUpdateLedgerAccounts={canUpdateLedgerAccounts}
              canUpdateLedgerTransactions={canUpdateLedgerTransactions}
              canUpdateLedgerAccountCategories={
                canUpdateLedgerAccountCategories
              }
              canUpdateLedgerAccountSettlements={
                canUpdateLedgerAccountSettlements
              }
              ledgerId={ledger.id}
            />
          )}
          {entityId && entityType === "LedgerTransaction" && !skipActions && (
            <div className="justify-end pl-2">
              <Popover>
                <PopoverTrigger buttonHeight="small" hideFocusOutline>
                  <div id="actions">Actions</div>
                  <Icon
                    iconName="caret_down"
                    color="currentColor"
                    className="text-black"
                  />
                </PopoverTrigger>
                <PopoverPanel
                  className="badge-action-dropdown reports-button-panel"
                  anchorOrigin={{ horizontal: "right" }}
                >
                  <ActionItem
                    onClick={(event: ButtonClickEventTypes) => {
                      event?.stopPropagation();
                      handleLinkClick(
                        `/ledger_transactions/${entityId}/edit`,
                        event,
                      );
                    }}
                  >
                    <div id="edit">Edit</div>
                  </ActionItem>
                  {ledgerTransactionStatus === "posted" && (
                    <ActionItem
                      onClick={(event: ButtonClickEventTypes) => {
                        event?.stopPropagation();
                        handleLinkClick(
                          `/ledger_transactions/${entityId}/reverse`,
                          event,
                        );
                      }}
                    >
                      <div id="reverse">Reverse</div>
                    </ActionItem>
                  )}
                </PopoverPanel>
              </Popover>
            </div>
          )}
        </div>
      </div>
      {!entityId && (
        <div className="flex w-full pb-6">
          <Tabs
            selected={selectedTab || ""}
            onClick={
              onTabChange as (tab: string, event: ButtonClickEventTypes) => void
            }
            tabs={{
              [ACCOUNTS_TAB]: "Accounts",
              [TRANSACTION_TAB]: "Transactions",
              [ENTRIES_TAB]: "Entries",
              [ACCOUNT_CATEGORIES_TAB]: "Categories",
              [SETTLEMENTS_TAB]: "Settlements",
              [LEDGERABLE_EVENTS_TAB]: "Ledgerable Events",
            }}
          />
        </div>
      )}
    </div>
  );
}

export default LedgersHeader;
