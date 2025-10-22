import React, { useState, useCallback, useEffect, useMemo } from "react";
import * as Sentry from "@sentry/browser";
import useLiveConfiguration from "~/common/utilities/useLiveConfiguration";
import {
  ExternalAccount__StatusEnum,
  useBulkReviewReviewablesMutation,
  useReviewReviewablesMutation,
  useApprovalsExternalAccountListViewQuery,
  ReviewActionEnum,
  ReviewReviewablesFilterInput,
  ReviewReviewablesMutationVariables,
  RuleResourceTypeEnum,
  BulkReviewReviewablesMutationVariables,
  Reviewer,
} from "../../../generated/dashboard/graphqlSchema";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { ConfirmModal } from "../../../common/ui-components";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import { PRETTY_PAYMENT_TYPE_MAPPING } from "../../constants";
import { parse, stringify } from "../../../common/utilities/queryString";
import ApprovalsScopeSelector from "../../components/ApprovalsScopeSelector";
import { ExportDataParams } from "../../components/ExportDataButton";
import {
  ApprovalsExternalAccountQueryFilter,
  getApprovalsExternalAccountSearchComponents,
} from "../../../common/search_components/approvalsExternalAccountSearchComponents";
import { EXTERNAL_ACCOUNT } from "../../../generated/dashboard/types/resources";
import { useDispatchContext } from "../../MessageProvider";
import { combinedReviewers } from "./ApprovalsUtils";

type ReviewState = {
  count: number;
  totalCount: number;
  actionName: string | null;
  ids: Array<string>;
  selectEverything: boolean;
};

type Actions = {
  Approve: (
    actionName: string,
    ids: Array<string>,
    selectEverything: boolean,
  ) => void;
  Deny: (
    actionName: string,
    ids: Array<string>,
    selectEverything: boolean,
  ) => void;
};

function ApprovalsExternalAccountListView() {
  const {
    scopeByPendingMyApproval: initialScopeByPendingMyApproval,
    reviewAsGroupId: initialReviewAsGroupId,
    reviewAsAdminOverride: initialReviewAsAdminOverride,
    includeFutureApprovals: initialIncludeFutureApprovals,
  } = parse(window.location.search);

  const [scopeByPendingMyApproval, setScopeByPendingMyApproval] = useState<
    boolean | null | undefined
  >(
    initialScopeByPendingMyApproval !== undefined
      ? initialScopeByPendingMyApproval === "true"
      : // if scopeByPendingMyApproval is not defined in url then assuming bad state, so force to initial state.
        // ApprovalsScopeSelector is tightly coupled here also selecting the same initial state of pendingMyApproval
        true,
  );
  const [reviewAsGroupSelectedLabel, setReviewAsGroupSelectedLabel] = useState<
    string | null
  >(null);

  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [isReviewing, setIsReviewing] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fetchFromActionSelect, setFetchFromActionSelect] =
    useState<boolean>(false);
  const [confirmReviewState, setConfirmReviewState] = useState<ReviewState>({
    count: 0,
    totalCount: 0,
    actionName: null,
    ids: [],
    selectEverything: false,
  });
  const [enabled, loadingLiveConfig, errorLiveConfig] = useLiveConfiguration({
    featureName: "advanced_approvals_phase_2",
  });

  const sequentialApprovalRulesEnabled =
    (!loadingLiveConfig && !errorLiveConfig && enabled) ?? false;

  const [filters, setFilters] = useState<ReviewReviewablesFilterInput>({
    scopeByPendingMyApproval,
    reviewAsGroupId:
      initialReviewAsGroupId !== "undefined"
        ? (initialReviewAsGroupId as string)
        : null,
    reviewAsAdminOverride:
      initialReviewAsAdminOverride !== "undefined"
        ? initialReviewAsAdminOverride === "true"
        : false,
    includeFutureApprovals:
      initialIncludeFutureApprovals !== "undefined"
        ? initialIncludeFutureApprovals === "true" &&
          (sequentialApprovalRulesEnabled as boolean)
        : false,
    status: ExternalAccount__StatusEnum.NeedsApproval,
  });

  const transformQueryStringToFilters = (
    optionQuery: ApprovalsExternalAccountQueryFilter,
  ): ReviewReviewablesFilterInput => ({
    status: ExternalAccount__StatusEnum.NeedsApproval,
    name: optionQuery.name,
    metadata: JSON.stringify(optionQuery.metadata),
    scopeByPendingMyApproval,
    scopeByPendingReviewer: !scopeByPendingMyApproval,
    reviewAsGroupId: optionQuery.reviewAsGroupId,
    includeFutureApprovals:
      (typeof optionQuery.includeFutureApprovals === "string"
        ? optionQuery.includeFutureApprovals === "true"
        : optionQuery.includeFutureApprovals) &&
      (sequentialApprovalRulesEnabled as boolean),
  });

  const {
    loading,
    data,
    error: fetchingError,
    refetch,
  } = useApprovalsExternalAccountListViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      filters: {},
      first: INITIAL_PAGINATION.perPage,
      resourceType: RuleResourceTypeEnum.ExternalAccount,
      status: ExternalAccount__StatusEnum.NeedsApproval,
    },
  });

  const externalAccounts = useMemo(
    () =>
      loading || !data || fetchingError
        ? []
        : data.externalAccounts.edges.map(({ node }) => {
            const supportedPaymentTypes: string[] = [];
            if (node.check) {
              supportedPaymentTypes.push(PRETTY_PAYMENT_TYPE_MAPPING.check);
            }
            if (node.ach) {
              supportedPaymentTypes.push(PRETTY_PAYMENT_TYPE_MAPPING.ach);
            }
            if (node.wire) {
              supportedPaymentTypes.push(PRETTY_PAYMENT_TYPE_MAPPING.wire);
            }
            if (node.rtp) {
              supportedPaymentTypes.push(PRETTY_PAYMENT_TYPE_MAPPING.rtp);
            }

            return {
              ...node,
              supportedPaymentTypes: supportedPaymentTypes.join(", "),
              name: node?.partyName,
              address: node?.partyAddress?.full,
              waitingOn: combinedReviewers(
                node?.review?.reviewers as Reviewer[],
              ),
            };
          }),
    [loading, data, fetchingError],
  );

  const onReviewerScopeChange = (
    newScopeByPendingMyApproval: boolean | null,
  ): void => {
    setScopeByPendingMyApproval(newScopeByPendingMyApproval);

    const newFilters = {
      ...filters,
      status: ExternalAccount__StatusEnum.NeedsApproval,
      scopeByPendingMyApproval: newScopeByPendingMyApproval,
      reviewAsGroupId: null,
      includeFutureApprovals: false,
    };

    const newQuery = {
      ...parse(window.location.search),
      reviewAsGroupId: null,
    };

    window.history.replaceState(null, "", `?${stringify(newQuery)}`);

    setReviewAsGroupSelectedLabel(null);
    setFilters(newFilters);

    refetch({
      filters: newFilters,
      ...newFilters,
    }).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: ApprovalsExternalAccountQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;

    const newFilters = transformQueryStringToFilters(query);

    setReviewAsGroupSelectedLabel(query.reviewAsGroupSelectedLabel);
    setFetchFromActionSelect(false);
    setFilters(newFilters);

    await refetch({
      filters: newFilters,
      ...newFilters,
      ...cursorPaginationParams,
      status: ExternalAccount__StatusEnum.NeedsApproval,
    });
  };

  const dataMapping = useMemo(
    () => ({
      name: "Name",
      waitingOn: "Waiting on",
      accountNumber: "Account Number",
      abaRoutingNumber: "Routing Number",
      supportedPaymentTypes: "Supported Payment Types",
      address: "Address",
    }),
    [],
  );

  const styleMapping = useMemo(
    () => ({
      name: "table-entry-hide-small",
      waiting_on: "table-entry-wide table-entry-hide-small",
      accountNumber: "table-entry-hide-small",
      abaRoutingNumber: "table-entry-hide-small",
      supportedPaymentTypes: "table-entry-wide table-entry-hide-small",
      address: "table-entry-wide table-entry-hide-small",
    }),
    [],
  );

  const [reviewReviewablesMutation] = useReviewReviewablesMutation({
    refetchQueries: ["ApprovalsExternalAccountListView"],
  });
  const [bulkReviewReviewablesMutation] = useBulkReviewReviewablesMutation();

  useEffect((): void => {
    if (fetchingError) {
      dispatchError("An error occurred");
    }
  }, [fetchingError, dispatchError]);

  useEffect((): void => {
    if (data) {
      const totalReviewablesCount = data.countReviewablesTotal.totalCount;
      setConfirmReviewState({
        count: confirmReviewState.selectEverything
          ? totalReviewablesCount
          : confirmReviewState.ids.length,
        totalCount: fetchFromActionSelect
          ? confirmReviewState.totalCount
          : totalReviewablesCount,
        actionName: confirmReviewState.actionName,
        ids: confirmReviewState.ids,
        selectEverything: confirmReviewState.selectEverything,
      });
    }
  }, [
    data,
    confirmReviewState.actionName,
    confirmReviewState.ids,
    confirmReviewState.selectEverything,
    confirmReviewState.totalCount,
    fetchFromActionSelect,
  ]);

  const reviewReviewablesFunc = useCallback(
    (review: string, ids: Array<string>, reviewAsGroupId: string) => {
      const reviewReviewablesInput: ReviewReviewablesMutationVariables = {
        input: {
          input: {
            ids,
            reviewAction:
              review === "Approve"
                ? ReviewActionEnum.Approve
                : ReviewActionEnum.Deny,
            reviewAsGroupId,
            reviewableType: RuleResourceTypeEnum.ExternalAccount,
          },
        },
      };

      reviewReviewablesMutation({ variables: reviewReviewablesInput })
        .then((reviewData) => {
          const allSucceeded = reviewData.data?.reviewReviewables?.allSucceeded;
          if (allSucceeded) {
            setFetchFromActionSelect(false);

            refetch({
              filters,
            }).catch((err) => {
              Sentry.captureException(err);
            });

            dispatchSuccess(
              `${review} was successful. was successful. These payments may require approval from other Roles.`,
            );
          } else {
            dispatchError(`${review} was unsuccessful for at least one external account. Please refresh the page to \
                            ensure everything is up to date.`);
          }
        })
        .catch((error: { message?: string }) => {
          if (error.message != null) {
            const { errors } = JSON.parse(error.message) as {
              errors?: { message?: string };
            };
            if (errors?.message != null) {
              dispatchError(errors.message);
            }
          } else {
            dispatchError("An error occurred");
          }
        })
        .finally(() => setIsReviewing(false));
    },
    [
      reviewReviewablesMutation,
      dispatchError,
      dispatchSuccess,
      refetch,
      filters,
    ],
  );

  const reviewAllReviewablesFunc = useCallback(
    (
      queryFilters: ReviewReviewablesFilterInput,
      total: number,
      review: string,
    ) => {
      const bulkReviewReviewablesInput: BulkReviewReviewablesMutationVariables =
        {
          input: {
            filters: {
              ...queryFilters,
            },
            expectedReviewablesCount: total,
            reviewAction:
              review === "Approve"
                ? ReviewActionEnum.Approve
                : ReviewActionEnum.Deny,
            reviewableType: RuleResourceTypeEnum.ExternalAccount,
          },
        };

      bulkReviewReviewablesMutation({ variables: bulkReviewReviewablesInput })
        .then((bulkReviewData) => {
          const errors =
            bulkReviewData?.data?.bulkReviewReviewables?.errors ?? [];

          if (errors.length === 0) {
            const reviewWord = review === "Approve" ? "approvals" : "denials";
            dispatchSuccess(`Please refresh the page to see the status of your approval queue. Large batch \
                              ${reviewWord} may take longer to fully process.`);
          } else {
            dispatchError(errors.toString());
          }
        })
        .catch((error: { message?: string }) => {
          if (error.message != null) {
            const { errors } = JSON.parse(error.message) as {
              errors?: { message?: string };
            };
            if (errors?.message != null) {
              dispatchError(errors.message);
            }
          } else {
            dispatchError("An error occurred");
          }
        });
    },
    [bulkReviewReviewablesMutation, dispatchError, dispatchSuccess],
  );

  const onBulkReview = useCallback((): void => {
    setIsReviewing(true);
    setIsConfirmOpen(false);

    const {
      actionName,
      ids,
      selectEverything,
      count: expectedTotalCount,
    } = confirmReviewState;

    if (actionName == null) {
      throw new Error("Unable to act on null action.");
    }

    if (selectEverything) {
      reviewAllReviewablesFunc(
        {
          ...filters,
          status: ExternalAccount__StatusEnum.NeedsApproval,
        },
        expectedTotalCount,
        actionName,
      );
      // (mattgmarcus) Don't setIsReviewing(false) so that you don't double click things as a user
    } else {
      reviewReviewablesFunc(actionName, ids, filters.reviewAsGroupId as string);
    }
  }, [
    reviewAllReviewablesFunc,
    confirmReviewState,
    filters,
    reviewReviewablesFunc,
  ]);

  const onAction = useCallback(
    (actionName: string, ids: Array<string>, selectEverything: boolean) => {
      if (selectEverything || ids.length > 1) {
        setIsConfirmOpen(true);
        setFetchFromActionSelect(true);
        setConfirmReviewState({
          ...confirmReviewState,
          actionName,
          ids,
          selectEverything,
        });
      } else {
        setIsReviewing(true);
        reviewReviewablesFunc(
          actionName,
          ids,
          filters.reviewAsGroupId as string,
        );
      }
    },
    [reviewReviewablesFunc, confirmReviewState, filters],
  );

  const enableActions = !!scopeByPendingMyApproval;
  const actions = useMemo((): Actions | Record<string, never> => {
    if (enableActions) {
      return {
        Approve: onAction,
        Deny: onAction,
      };
    }

    return {};
  }, [enableActions, onAction]);

  function confirmReviewBody(): JSX.Element {
    const { actionName, count } = confirmReviewState;

    return (
      <div>
        {`Please confirm that you would like to ${
          actionName === "Approve" ? "approve" : "deny"
        } ${count} external \
         accounts with the ${
           reviewAsGroupSelectedLabel as string
         } role. Any pending payment orders that include these external accounts will move to the approved state if \
         they do not have any other pending approvals`}
      </div>
    );
  }

  const exportDataParams: ExportDataParams = {
    params: {
      scope_by_pending_my_approval: scopeByPendingMyApproval,
      status: ExternalAccount__StatusEnum.NeedsApproval,
    },
  };

  const searchComponents = getApprovalsExternalAccountSearchComponents(
    sequentialApprovalRulesEnabled as boolean,
    scopeByPendingMyApproval,
  );

  return (
    <>
      <ApprovalsScopeSelector
        scopeByPendingMyApproval={scopeByPendingMyApproval}
        onReviewerScopeChange={onReviewerScopeChange}
      />
      <EntityTableView
        data={externalAccounts}
        dataMapping={dataMapping}
        loading={loading}
        actions={actions}
        styleMapping={styleMapping}
        disableActionButtons={isReviewing || !filters.reviewAsGroupId}
        disableBulkActions={!filters.reviewAsGroupId}
        disableActionsHoverMessage="You must select an approving group to review"
        enableActions={enableActions}
        totalCount={confirmReviewState.totalCount}
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.externalAccounts?.pageInfo}
        resource={EXTERNAL_ACCOUNT}
        customizableColumns
        enableExportData
        exportDataParams={exportDataParams}
        initialShowSearchArea={false}
      />
      <ConfirmModal
        isOpen={isConfirmOpen}
        setIsOpen={setIsConfirmOpen}
        title={
          confirmReviewState.actionName === "Approve"
            ? "Confirm Approval"
            : "Confirm Denial"
        }
        onConfirm={onBulkReview}
        confirmText={confirmReviewState.actionName ?? "Confirm"}
      >
        {confirmReviewBody()}
      </ConfirmModal>
    </>
  );
}

export default ApprovalsExternalAccountListView;
