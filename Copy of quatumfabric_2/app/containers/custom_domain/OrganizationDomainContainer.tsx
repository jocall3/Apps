import { FormikHelpers } from "formik";
import React, { useEffect, useState } from "react";
import { ApolloError, ApolloQueryResult } from "@apollo/client";
import {
  Alert,
  Badge,
  BadgeType,
  Button,
  Icon,
  IndexTable,
  IndexTableSkeletonLoader,
  Popover,
  PopoverPanel,
  PopoverTrigger,
  DateTime,
} from "../../../common/ui-components";
import { ButtonType } from "../../../common/ui-components/Button/Button";
import useErrorBanner from "../../../common/utilities/useErrorBanner";
import useSuccessBanner from "../../../common/utilities/useSuccessBanner";
import {
  useBulkRefreshCustomEmailDomainVerificationStatusMutation,
  useCreateCustomEmailDomainMutation,
  useDeleteCustomEmailDomainMutation,
  useUpdateCustomEmailDomainMutation,
  useSendTestEmailMutation,
  CustomEmailDomainViewQuery,
  CustomEmailDomain,
} from "../../../generated/dashboard/graphqlSchema";
import CustomEmailDomainActionItem, {
  MT_MAIL_DOMAIN_ID,
} from "./CustomEmailDomainActionItem";
import DnsVerificationStatusBadge from "./DnsVerificationStatusBadge";
import DomainCardForm from "./DomainCardForm";
import CustomEmailDomainModal from "./CustomEmailDomainModal";

const MAPPING = {
  domain: "Domain",
  default: "",
  status: "Status",
  updatedAt: "Updated",
  actions: "",
};

const STYLE_MAPPING = {
  domain: "table-entry-wide items-center !py-1",
  default: "!py-1 items-center",
  status: "table-entry-wide items-center !py-1",
  updatedAt: "flex justify-start table-entry-hide-small items-center",
  actions: "!py-1 items-center",
};

interface OrganizationDomainContainerProps {
  setAlert: (alert: React.ReactNode) => void;
  data: CustomEmailDomainViewQuery | undefined;
  loading: boolean;
  error: ApolloError | undefined;
  refetch: () => Promise<ApolloQueryResult<CustomEmailDomainViewQuery>>;
}

const CUSTOM_EMAIL_DOMAIN_LIMIT = 5;

function OrganizationDomainContainer({
  setAlert,
  data,
  loading,
  error,
  refetch,
}: OrganizationDomainContainerProps) {
  const [isNewDomainCardOpen, setIsNewDomainCardOpen] = useState(false);
  const [isCustomEmailDomainModalOpen, setIsCustomEmailDomainModalOpen] =
    useState(false);
  const [reachedCustomEmailDomainLimit, setReachedCustomEmailDomainLimit] =
    useState(false);
  const [customEmailDomainToShow, setCustomEmailDomainToShow] =
    useState<CustomEmailDomain | null>(null);
  const [createCustomEmailDomain] = useCreateCustomEmailDomainMutation();
  const [deleteCustomEmailDomain] = useDeleteCustomEmailDomainMutation();
  const [setDefaultCustomEmailDomain] = useUpdateCustomEmailDomainMutation();
  const [bulkRefreshCustomEmailDomainVerificationStatus] =
    useBulkRefreshCustomEmailDomainVerificationStatusMutation();
  const [sendTestEmail] = useSendTestEmailMutation();

  useEffect(() => {
    let isCustomEmailDomainLimitReached = false;
    if (
      data &&
      data.customEmailDomains?.edges.length &&
      data.customEmailDomains?.edges.length > CUSTOM_EMAIL_DOMAIN_LIMIT
    ) {
      isCustomEmailDomainLimitReached = true;
    }
    setReachedCustomEmailDomainLimit(isCustomEmailDomainLimitReached);
  }, [data]);

  const flashError = useErrorBanner();
  const flashSuccess = useSuccessBanner();

  const onBulkRefreshCustomEmailDomainVerificationStatus = (): void => {
    bulkRefreshCustomEmailDomainVerificationStatus({
      variables: {
        input: {},
      },
    })
      .then(async () => {
        await refetch();
      })
      .catch((e: Error) => {
        flashError(e.message);
      });
  };

  const onSetDefaultCustomEmailDomain = (customEmailDomainId: string): void => {
    const defaultValue = customEmailDomainId !== MT_MAIL_DOMAIN_ID;
    setDefaultCustomEmailDomain({
      variables: {
        input: {
          id: customEmailDomainId,
          default: defaultValue,
        },
      },
    })
      .then(async (result) => {
        if (result?.data?.updateCustomEmailDomain?.errors.length) {
          flashError(result.data.updateCustomEmailDomain.errors[0]);
        } else {
          await refetch();
        }
      })
      .catch((e: Error) => {
        flashError(e.message);
      });
  };

  const onDeleteCustomEmailDomain = (customEmailDomainId: string): void => {
    deleteCustomEmailDomain({
      variables: {
        input: { id: customEmailDomainId },
      },
    })
      .then(async (result) => {
        if (result?.data?.deleteCustomEmailDomain?.errors.length) {
          flashError(result.data.deleteCustomEmailDomain.errors[0]);
        } else {
          await refetch();
        }
      })
      .catch((e: Error) => {
        flashError(e.message);
      });
  };

  const onCreateCustomEmailDomain = (
    domain: string,
    actions: FormikHelpers<{
      customEmailDomainInput: string;
    }>,
  ) => {
    createCustomEmailDomain({
      variables: {
        input: {
          input: {
            customEmailDomain: domain,
          },
        },
      },
    })
      .then(async (result) => {
        if (
          result?.data?.createCustomEmailDomain?.serializedErrors
            ?.customEmailDomain
        ) {
          actions.setFieldError(
            "customEmailDomainInput",
            result.data.createCustomEmailDomain.serializedErrors
              .customEmailDomain,
          );
        } else if (result?.data?.createCustomEmailDomain?.errors.length) {
          flashError(result.data.createCustomEmailDomain.errors[0]);
        } else {
          setIsNewDomainCardOpen(false);
          await refetch();
          setAlert(
            <Alert alertType="success" onClear={(): void => setAlert(null)}>
              DNS records are being generated for your new domain. You should
              receive an email with them shortly.
              <a href="https://docs.moderntreasury.com/docs/custom-email-domains">
                &nbsp; Learn more.
              </a>
            </Alert>,
          );
        }
      })
      .catch((e: Error) => {
        flashError(e.message);
      })
      .finally(() => {
        actions.setSubmitting(false);
      });
  };

  const onSendTestEmail = (customEmailDomainId: string): void => {
    sendTestEmail({
      variables: {
        input: { id: customEmailDomainId },
      },
    })
      .then((result) => {
        if (result?.data?.sendTestEmail?.errors.length) {
          flashError(result.data.sendTestEmail.errors[0]);
        } else {
          flashSuccess("Test Email Successfully Sent");
        }
      })
      .catch((e: Error) => {
        flashError(e.message);
      });
  };

  const resetCustomEmailDomainModal = () => {
    setIsCustomEmailDomainModalOpen(false);
    setCustomEmailDomainToShow(null);
  };

  if (loading) {
    return (
      <IndexTableSkeletonLoader headers={Object.keys(MAPPING)} numRows={14} />
    );
  }

  const customEmailDomains =
    !data || error
      ? []
      : data.customEmailDomains?.edges.map(({ node }) => ({
          ...node,
          domain: (
            <div className="flex flex-row items-center gap-2">
              <div>{node.domain}</div>
            </div>
          ),
          default: node.default ? (
            <div className="flex flex-row items-center">
              <Badge text="Default" type={BadgeType.Default} keepCaseFormat />
            </div>
          ) : (
            " "
          ),
          status: (
            <DnsVerificationStatusBadge status={node.verificationStatus} />
          ),
          updatedAt: node.updatedAt ? (
            <DateTime timestamp={node.updatedAt} />
          ) : (
            <p className="text-gray-500">N/A</p>
          ),
          actions: (
            <Popover display="block">
              <PopoverTrigger
                className="border-none"
                buttonType="text"
                buttonHeight="small"
                hideFocusOutline
              >
                <div className="z-10 py-0" id={`${node.domain}`}>
                  <Icon
                    iconName="more_horizontal"
                    className="text-gray-600"
                    color="currentColor"
                    size="s"
                  />
                </div>
              </PopoverTrigger>
              <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
                {(panelProps: { close: () => void }) => (
                  <CustomEmailDomainActionItem
                    customEmailDomain={node}
                    showDnsRecordOnClickFunc={() => {
                      setIsCustomEmailDomainModalOpen(true);
                      setCustomEmailDomainToShow(node);
                      panelProps.close();
                    }}
                    deleteCustomEmailDomainOnClickFunc={() => {
                      onDeleteCustomEmailDomain(node.id);
                      panelProps.close();
                    }}
                    setAsDefaultOnClickFunc={() => {
                      onSetDefaultCustomEmailDomain(node.id);
                      panelProps.close();
                    }}
                    sendTestEmailFunc={() => {
                      onSendTestEmail(node.id);
                      panelProps.close();
                    }}
                  />
                )}
              </PopoverPanel>
            </Popover>
          ),
        }));

  return (
    <div>
      {isCustomEmailDomainModalOpen && (
        <CustomEmailDomainModal
          isOpen={isCustomEmailDomainModalOpen}
          handleModalClose={resetCustomEmailDomainModal}
          customEmailDomain={customEmailDomainToShow}
        />
      )}
      <div>
        <div className="relative mb-2 mt-1 flex flex-row space-x-6">
          <div className="font-medium">Add a Custom Domain</div>
        </div>
        <div className="pb-6 text-sm">
          Custom domains may be used to send customer emails. You need to upload
          DNS records to your domain provider. Once verified, a custom domain
          may be set as the default.
          <a href="https://docs.moderntreasury.com/docs/custom-email-domains">
            &nbsp; Learn more.
          </a>
        </div>
        <div className="relative">
          {isNewDomainCardOpen && (
            <DomainCardForm
              onClickFunc={() => setIsNewDomainCardOpen(false)}
              onSubmitFunc={onCreateCustomEmailDomain}
            />
          )}
          <IndexTable
            dataMapping={MAPPING}
            data={customEmailDomains || []}
            styleMapping={STYLE_MAPPING}
          />
          <div className="flex flex-row pt-4">
            <Button
              className="mr-4"
              buttonHeight="small"
              onClick={() => {
                onBulkRefreshCustomEmailDomainVerificationStatus();
              }}
              disabled={isNewDomainCardOpen}
            >
              <span className="text-xs">Refresh Status</span>
            </Button>
            <Button
              buttonHeight="small"
              buttonType={"primary" as ButtonType}
              onClick={() => {
                setIsNewDomainCardOpen(true);
              }}
              disabled={isNewDomainCardOpen || reachedCustomEmailDomainLimit}
              title={
                reachedCustomEmailDomainLimit
                  ? "You can have a maximum of 5 custom domains."
                  : ""
              }
            >
              <span className="text-xs">Add a Domain</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrganizationDomainContainer;
