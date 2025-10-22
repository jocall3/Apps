import React, { useState, useEffect, SetStateAction } from "react";
import Cookies from "js-cookie";
import { v4 } from "uuid";
import { useHistory } from "react-router-dom";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import {
  Button,
  PageHeader,
  LoadingLine,
  Layout,
  Icon,
  Clickable,
  DateRangeFormValues,
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  LiveConfigurationView,
} from "../../../common/ui-components";
import {
  ExportObjectEnum,
  CurrencyEnum,
  InternalAccount,
  useInternalAccountViewQuery,
} from "../../../generated/dashboard/graphqlSchema";
import usePageViewTracking from "../../../common/utilities/usePageViewTracking";
import InternalAccountTransactionsTable from "../internal_account_view/InternalAccountTransactionsTable";
import PaymentsByStatus from "../../components/PaymentsByStatus";
import AccountsOverviewBar from "../dashboard/widgets/reconciliation_overview/Widget";
import InternalAccountMetadata from "../internal_account_view/InternalAccountMetadata";
import InternalAccountCompanyIds from "../internal_account_view/InternalAccountCompanyIds";
import InternalAccountAccountCapabilities from "../internal_account_view/InternalAccountCapabilities";
import InternalAccountDetails from "../internal_account_view/InternalAccountDetails";
import InternalAccountBalanceChart from "../internal_account_view/InternalAccountBalanceChart";
import InternalTool from "../../components/InternalTool";
import HistoricalCashFlowChart from "../../components/transaction_cash_flow/HistoricalCashFlowChart";
import ExportDataButton from "../../components/ExportDataButton";
import EditInternalAccountModal from "../internal_account_view/EditInternalAccountModal";
import CashPlanningView from "../cash_planning/CashPlanningView";
import DateSearch from "../../components/search/DateSearch";
import {
  ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
  buildFilters,
} from "../reconciliation/utils";
import { ACCOUNT_ACTIONS } from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";
import AccountsInternalToolsView from "./AccountsInternalToolsView";
import InternalAccountLedgers from "../internal_account_view/InternalAccountLedgers";
import MoveMoneyDropdown from "~/app/components/MoveMoneyDropdown";
import BulkImportTransactionsButton from "~/app/components/BulkImportExpectedPaymentsButton";

function DetailHeader({
  title,
  rightTitleElement,
}: {
  title: string;
  rightTitleElement?: React.ReactNode;
}) {
  return (
    <>
      <div className="flex flex-row items-center justify-between">
        <h1 className="pb-2 text-base font-medium">{title}</h1>
        {rightTitleElement}
      </div>
      <hr className="border-gray-100 pb-4" />
    </>
  );
}

type RouterProps = {
  match: {
    params: {
      internalAccountId: string;
    };
  };
};

interface Sections {
  [key: string]: string;
}

const SECTIONS: Sections = {
  overview: "Overview",
  transactions: "Transactions",
  ledgers: "Ledgers",
  details: "Details",
};

function ConnectLedgerAccountButton() {
  const handleLinkClick = useHandleLinkClick();
  return (
    <Button
      onClick={(e) =>
        handleLinkClick(
          `https://docs.moderntreasury.com/ledgers/docs/link-a-ledger-account-to-an-internal-or-external-account`,
          e,
        )
      }
      buttonType="secondary"
    >
      Connect a Ledger Account
    </Button>
  );
}

function GoToLedgerAccountButton({
  ledgerAccountId,
}: {
  ledgerAccountId: string;
}) {
  const handleLinkClick = useHandleLinkClick();
  return (
    <Button
      onClick={(e) => handleLinkClick(`/ledger_accounts/${ledgerAccountId}`, e)}
      buttonType="secondary"
    >
      Go to Ledger Account
    </Button>
  );
}

function RightAction({
  currency,
  internalAccountId,
  spaceId,
  ledgerAccountId,
}: {
  currency: string;
  internalAccountId: string;
  spaceId?: string | null;
  ledgerAccountId?: string | null;
}) {
  const handleLinkClick = useHandleLinkClick();

  return (
    <div className="flex space-x-4">
      {ledgerAccountId ? (
        <GoToLedgerAccountButton ledgerAccountId={ledgerAccountId} />
      ) : (
        <ConnectLedgerAccountButton />
      )}
      <ExportDataButton
        exportableType={ExportObjectEnum.Transaction}
        exportDataParams={[
          {
            dropdownLabel: "Transactions",
            overrideExportableType: ExportObjectEnum.Transaction,
            params: {
              currency,
              internal_account_ids: [internalAccountId],
            },
          },
          {
            dropdownLabel: "Expected Payments",
            overrideExportableType: ExportObjectEnum.ExpectedPayment,
            params: {
              currency,
              internal_account_ids: [internalAccountId],
            },
          },
          {
            dropdownLabel: "Payment Orders",
            overrideExportableType: ExportObjectEnum.PaymentOrder,
            params: {
              originating_account_ids: [internalAccountId],
            },
          },
        ]}
      />
      {spaceId && <BulkImportTransactionsButton spaceId={spaceId} />}
      <LiveConfigurationView
        featureName="transfer_ingestion_wizard_enabled"
        enabledView={
          <Button
            onClick={(e) =>
              handleLinkClick(
                `/imports/new?internalAccountId=${internalAccountId}`,
                e,
              )
            }
            buttonType="primary"
          >
            Import
          </Button>
        }
        disabledView={
          <>
            <Button
              onClick={(event) =>
                handleLinkClick(
                  `/reconcile?${buildFilters(internalAccountId)}`,
                  event,
                )
              }
            >
              <Icon iconName="mt_reconciliation" size="s" />
              Reconcile Transactions
            </Button>
            <MoveMoneyDropdown />
          </>
        }
      />
    </div>
  );
}

type AccountViewProps = {
  initialSection?: string;
  handleTabChange?: (
    section: string,
    setCurrentSection: React.Dispatch<SetStateAction<string>>,
  ) => void;
  overrideRowLinkClickHandler?: (url: string) => void;
  inDrawer?: boolean;
} & RouterProps;

function AccountView({
  match: {
    params: { internalAccountId },
  },
  initialSection = "overview",
  handleTabChange,
  overrideRowLinkClickHandler,
  inDrawer = false,
}: AccountViewProps) {
  const searchParams = new URLSearchParams(window.location.search);
  const paramsSection = searchParams.get("section");

  const history = useHistory();
  const [section, setSection] = useState(paramsSection || initialSection);
  const [accountName, setAccountName] = useState("Account");
  const [connectionName, setConnectionName] = useState("Connection");
  const [connectionEntity, setConnectionEntity] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [query, setQuery] = useState(() => {
    const storedDateRange = Cookies.get("globalDateRange");
    if (storedDateRange) {
      return { dateRange: JSON.parse(storedDateRange) as DateRangeFormValues };
    }
    return { dateRange: ACCOUNT_DATE_RANGE_FILTER_OPTIONS[1].dateRange };
  });
  const [dateRangeDefaultLabel, setDateRangeDefaultLabel] = useState("");
  const setGlobalDateFilterLabel = React.useCallback(() => {
    setDateRangeDefaultLabel("Mixed");
  }, []);

  const setCurrentSection = (newSection: string) => {
    if (handleTabChange) {
      handleTabChange(newSection, setSection);
    } else {
      setSection(newSection);
      history.push(`/accounts/${internalAccountId}?&section=${newSection}`);
    }
  };

  usePageViewTracking();

  const { loading, data, refetch } = useInternalAccountViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      internalAccountId,
    },
  });
  const internalAccount = data?.internalAccount;
  const spaceId = internalAccount?.spaceId;
  const currency = internalAccount?.currency || "USD";
  const ledgerAccountId = data?.internalAccount?.ledgerAccount?.id;
  const ledgerAccountName = data?.internalAccount?.ledgerAccount?.name;

  useEffect(() => {
    if (internalAccount) {
      setAccountName(internalAccount?.longName);
      const vendorName =
        internalAccount?.connection?.nickname ||
        internalAccount.connection.vendor?.name;
      setConnectionName(vendorName || "Connection");
      setConnectionEntity(internalAccount?.connection?.entity || "entity");
    }
  }, [internalAccount, internalAccountId]);

  let content;
  switch (section) {
    case "overview":
      content = (
        <>
          <AccountsOverviewBar
            currency={currency}
            entityId={internalAccountId}
            dateRange={query.dateRange}
            setGlobalDateFilterLabel={setGlobalDateFilterLabel}
          />
          <Layout
            primaryContent={
              <InternalAccountBalanceChart
                internalAccountId={internalAccountId}
                internalAccountCurrency={currency as CurrencyEnum}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
            ratio="3/3"
          />
          <Layout
            primaryContent={
              <HistoricalCashFlowChart
                entityId={internalAccountId}
                entityType="InternalAccount"
                currency={currency as CurrencyEnum}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
            secondaryContent={
              <PaymentsByStatus
                entityId={internalAccountId}
                entityType="InternalAccount"
                currency={currency as CurrencyEnum}
                dateRange={query.dateRange}
                setGlobalDateFilterLabel={setGlobalDateFilterLabel}
              />
            }
          />
        </>
      );
      break;
    case "transactions":
      content = (
        <InternalAccountTransactionsTable
          currency={currency}
          internalAccountId={internalAccountId}
        />
      );
      break;
    case "cash_planning":
      content = (
        <CashPlanningView
          internalAccountId={internalAccountId}
          currency={currency}
        />
      );
      break;
    case "ledgers":
      content = (
        <InternalAccountLedgers
          internalAccountId={internalAccountId}
          ledgerAccountId={ledgerAccountId}
          overrideRowLinkClickHandler={overrideRowLinkClickHandler}
        />
      );
      break;
    case "details":
      content = (
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader className="flex items-center">
              <CardHeading>
                <CardTitle>Account Details</CardTitle>
              </CardHeading>
            </CardHeader>
            <CardContent>
              <InternalAccountDetails
                internalAccount={internalAccount as InternalAccount}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex items-center">
              <CardHeading>
                <CardTitle>Company IDs</CardTitle>
              </CardHeading>
            </CardHeader>
            <CardContent>
              <InternalAccountCompanyIds
                internalAccount={internalAccount as InternalAccount}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex items-center">
              <CardHeading>
                <CardTitle>Capabilities</CardTitle>
              </CardHeading>
            </CardHeader>
            <CardContent>
              <InternalAccountAccountCapabilities
                internalAccount={internalAccount as InternalAccount}
              />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <DetailHeader
                title="Metadata"
                rightTitleElement={
                  <Clickable onClick={() => setIsEditModalOpen(true)}>
                    <div className="flex items-center gap-1 text-blue-400">
                      Add
                      <Icon
                        iconName="arrow_forward"
                        size="s"
                        color="currentColor"
                        className="text-blue-400"
                      />
                    </div>
                  </Clickable>
                }
              />
              <InternalAccountMetadata
                internalAccount={internalAccount as InternalAccount}
              />
              {isEditModalOpen && internalAccount && (
                <EditInternalAccountModal
                  internalAccount={internalAccount as InternalAccount}
                  setIsOpen={setIsEditModalOpen}
                  refetch={refetch}
                />
              )}
            </CardContent>
          </Card>
        </div>
      );
      break;
    default:
      content = (
        <div className="flex h-12 w-auto">
          <LoadingLine noHeight />
        </div>
      );
      break;
  }

  const crumbs = inDrawer
    ? []
    : [
        { name: "Cash Management", path: "/accounts" },
        {
          name: `${connectionName} (${currency})`,
          path: `/accounts/connections/${connectionEntity}/${currency.toLowerCase()}`,
        },
        { name: accountName },
      ];

  const showDatePicker = section === "overview";

  return (
    <PageHeader
      right={
        <RightAction
          currency={currency}
          internalAccountId={internalAccountId}
          spaceId={spaceId}
          ledgerAccountId={ledgerAccountId}
        />
      }
      crumbs={crumbs}
      title={accountName}
      subtitle={
        ledgerAccountId && (
          <a href={`/ledger_accounts/${ledgerAccountId}`}>
            Ledger Account: {ledgerAccountName}
          </a>
        )
      }
      hideBottomBorder
      loading={loading}
      sections={SECTIONS}
      currentSection={section}
      setCurrentSection={setCurrentSection}
    >
      <InternalTool>
        <AccountsInternalToolsView internalAccountId={internalAccountId} />
      </InternalTool>
      <>
        {showDatePicker && (
          <div className="flex">
            <DateSearch
              anchorOrigin={{ horizontal: "left" }}
              key={v4()}
              query={query}
              field="dateRange"
              options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
              updateQuery={(input: Record<string, DateRangeFormValues>) => {
                Cookies.set(
                  "globalDateRange",
                  JSON.stringify(input.dateRange),
                  {
                    expires: 7,
                  },
                );

                setQuery({ dateRange: input.dateRange });
                trackEvent(null, ACCOUNT_ACTIONS.CHANGED_GLOBAL_DATE_FILTER, {
                  path: window.location.pathname,
                });
              }}
              defaultLabel={
                dateRangeDefaultLabel !== "" ? dateRangeDefaultLabel : undefined
              }
              showIcon
              showStartAndEndDateArrow={false}
            />
          </div>
        )}
        {content}
      </>
    </PageHeader>
  );
}

export default AccountView;
