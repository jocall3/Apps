import React, { useState, useCallback, useEffect, useMemo } from "react";
import isEmpty from "lodash/isEmpty";
import * as Sentry from "@sentry/browser";
import { cn } from "~/common/utilities/cn";
import useLiveConfiguration from "~/common/utilities/useLiveConfiguration";
import { dateSearchMapper } from "../../components/search/DateSearch";
import {
  PaymentOrder__StatusEnum,
  useBulkReviewPaymentOrdersMutation,
  useReviewPaymentOrdersMutation,
  useApprovalsPaymentOrderListViewQuery,
  useCalculatePaymentOrderReviewsTotalAmountQuery,
  ReviewActionEnum,
  ReviewPaymentOrdersFilterInput,
  PaymentTypeWithPriorityEnum,
  ReviewPaymentOrdersMutationVariables,
  Reviewer,
} from "../../../generated/dashboard/graphqlSchema";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import { ConfirmModal } from "../../../common/ui-components";
import { parse, stringify } from "../../../common/utilities/queryString";
import ApprovalsScopeSelector from "../../components/ApprovalsScopeSelector";
import { ExportDataParams } from "../../components/ExportDataButton";
import {
  ApprovalsPaymentOrderQueryFilter,
  getApprovalsPaymentOrderSearchComponents,
} from "../../../common/search_components/approvalsPaymentOrderSearchComponents";
import { PAYMENT_ORDER } from "../../../generated/dashboard/types/resources";
import { useDispatchContext } from "../../MessageProvider";
import { combinedReviewers } from "./ApprovalsUtils";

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

function ApprovalsPaymentOrderListView() {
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

  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [isReviewing, setIsReviewing] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fetchFromActionSelect, setFetchFromActionSelect] =
    useState<boolean>(false);
  const [reviewAsGroupSelectedLabel, setReviewAsGroupSelectedLabel] = useState<
    string | null
  >(null);
  const [confirmReviewState, setConfirmReviewState] = useState<{
    creditAmount: string | null;
    debitAmount: string | null;
    count: number;
    totalCount: number;
    actionName: string | null;
    ids: Array<string>;
    selectEverything: boolean;
  }>({
    creditAmount: null,
    debitAmount: null,
    count: 0,
    totalCount: 0,
    actionName: null,
    ids: [],
    selectEverything: false,
  });

  const [internalAccountId, setInternalAccountId] = useState<
    string | undefined
  >(undefined);
  const [enabled, loadingLiveConfig, errorLiveConfig] = useLiveConfiguration({
    featureName: "advanced_approvals_phase_2",
  });

  const sequentialApprovalRulesEnabled =
    (!loadingLiveConfig && !errorLiveConfig && enabled) ?? false;

  const [filters, setFilters] = useState<ReviewPaymentOrdersFilterInput>({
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
    status: PaymentOrder__StatusEnum.NeedsApproval,
  });

  const transformQueryStringToFilters = (
    optionQuery: ApprovalsPaymentOrderQueryFilter,
  ): ReviewPaymentOrdersFilterInput => {
    const gte = optionQuery?.amount?.gte;
    const lte = optionQuery?.amount?.lte;

    setInternalAccountId(optionQuery.originating_account_id);

    return {
      status: PaymentOrder__StatusEnum.NeedsApproval,
      typeWithPriority:
        optionQuery.type_with_priority as PaymentTypeWithPriorityEnum,
      direction: optionQuery.direction,
      description: optionQuery.description,
      amount: optionQuery.amount && {
        lte: !Number.isNaN(lte) && lte != null ? parseInt(lte, 10) : undefined,
        gte: !Number.isNaN(gte) && gte != null ? parseInt(gte, 10) : undefined,
      },
      effectiveDate: dateSearchMapper(optionQuery.effective_date),
      counterpartyId: optionQuery.counterparty_id,
      originatingAccountId: optionQuery.originating_account_id,
      metadata: JSON.stringify(optionQuery.metadata),
      scopeByPendingMyApproval,
      scopeByPendingReviewer: !scopeByPendingMyApproval,
      createdAt: dateSearchMapper(optionQuery.created_at),
      reviewAsGroupId: optionQuery.reviewAsGroupId,
      reviewAsAdminOverride: optionQuery.reviewAsAdminOverride === "true",
      includeFutureApprovals:
        (typeof optionQuery.includeFutureApprovals === "string"
          ? optionQuery.includeFutureApprovals === "true"
          : optionQuery.includeFutureApprovals) &&
        (sequentialApprovalRulesEnabled as boolean),
    };
  };

  const {
    loading,
    data,
    error: fetchingError,
    refetch,
  } = useApprovalsPaymentOrderListViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
      status: PaymentOrder__StatusEnum.NeedsApproval,
    },
  });

  const {
    data: calcData,
    loading: calcLoading,
    refetch: refetchCalc,
  } = useCalculatePaymentOrderReviewsTotalAmountQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      filters: {
        ...filters,
        status: PaymentOrder__StatusEnum.NeedsApproval,
        scopeByPendingMyApproval,
        scopeByPendingReviewer: !scopeByPendingMyApproval,
      },
    },
  });

  const paymentOrders = useMemo(
    () =>
      loading || !data || fetchingError
        ? []
        : data.paymentOrders.edges.map(({ node }) => ({
            ...node,
            waitingOn: combinedReviewers(node.reviewers as Reviewer[]),
          })),
    [loading, data, fetchingError],
  );

  const onReviewerScopeChange = (
    newScopeByPendingMyApproval: boolean | null,
  ): void => {
    setScopeByPendingMyApproval(newScopeByPendingMyApproval);

    const newFilters = {
      ...filters,
      status: PaymentOrder__StatusEnum.NeedsApproval,
      scopeByPendingMyApproval: newScopeByPendingMyApproval,
      scopeByPendingReviewer: !newScopeByPendingMyApproval,
      reviewAsGroupId: null,
      reviewAsAdminOverride: false,
      includeFutureApprovals: false,
    };

    const newQuery = {
      ...parse(window.location.search),
      reviewAsGroupId: null,
    };

    window.history.replaceState(null, "", `?${stringify(newQuery)}`);

    setFilters(newFilters);
    setReviewAsGroupSelectedLabel(null);

    refetch({
      ...newFilters,
    }).catch((err) => {
      Sentry.captureException(err);
    });

    refetchCalc({ filters: { ...newFilters } }).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: ApprovalsPaymentOrderQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;

    const newFilters = transformQueryStringToFilters(query);

    setReviewAsGroupSelectedLabel(query.reviewAsGroupSelectedLabel);
    setFetchFromActionSelect(false);
    setFilters(newFilters);

    await refetch({
      ...newFilters,
      ...cursorPaginationParams,
    });

    await refetchCalc({ filters: { ...newFilters } });
  };

  const dataMapping = useMemo(
    () => ({
      ...(internalAccountId == null && { accountShort: "Account" }),
      waitingOn: "Waiting on",
      prettyAmount: "Amount",
      description: "Description",
      beneficiaryName: "Counterparty",
      prettyType: "Type",
      effectiveDate: "Payment Date",
      sentence: "Description",
    }),
    [internalAccountId],
  );

  const styleMapping = useMemo(
    () => ({
      description: "table-entry-wide table-entry-hide-small",
      amount: cn("table-entry-hide-small", {
        "table-entry-right-align table-entry-small": !isEmpty(paymentOrders),
      }),
      accountShort: "table-entry-hide-small",
      waiting_on: "table-entry-hide-small",
      beneficiaryName: "table-entry-hide-small",
      prettyType: "table-entry-hide-small",
      effectiveDate: "table-entry-hide-small",
      sentence: "table-entry-show-small",
    }),
    [paymentOrders],
  );

  const [reviewPaymentOrdersMutation] = useReviewPaymentOrdersMutation({
    refetchQueries: ["ApprovalsPaymentOrderListView"],
  });
  const [bulkReviewPaymentOrdersMutation] =
    useBulkReviewPaymentOrdersMutation();

  useEffect((): void => {
    if (fetchingError) {
      dispatchError("An error occurred");
    }
  }, [fetchingError, dispatchError]);

  useEffect((): void => {
    if (calcData) {
      const calculation = calcData.calculatePaymentOrderReviewsTotalAmount;
      setConfirmReviewState({
        creditAmount: calculation?.prettyTotalCredits ?? null,
        debitAmount: calculation?.prettyTotalDebits ?? null,
        count: confirmReviewState.selectEverything
          ? calculation?.paymentOrdersTotalCount
          : confirmReviewState.ids.length,
        totalCount: fetchFromActionSelect
          ? confirmReviewState.totalCount
          : calculation?.paymentOrdersTotalCount,
        actionName: confirmReviewState.actionName,
        ids: confirmReviewState.ids,
        selectEverything: confirmReviewState.selectEverything,
      });
    }
  }, [
    calcData,
    confirmReviewState.actionName,
    confirmReviewState.ids,
    confirmReviewState.selectEverything,
    confirmReviewState.totalCount,
    fetchFromActionSelect,
  ]);

  const reviewPaymentOrdersFunc = useCallback(
    (
      review: string,
      ids: Array<string>,
      reviewAsGroupId: string,
      reviewAsAdminOverride: boolean,
    ) => {
      const reviewPaymentOrdersInput: ReviewPaymentOrdersMutationVariables = {
        input: {
          input: {
            ids,
            reviewAction:
              review === "Approve"
                ? ReviewActionEnum.Approve
                : ReviewActionEnum.Deny,
            reviewAsGroupId,
            reviewAsAdminOverride,
          },
        },
      };

      reviewPaymentOrdersMutation({
        variables: reviewPaymentOrdersInput,
        update: (cache) => {
          ids.forEach((id) => {
            const normalizedId = cache.identify({
              id,
              __typename: "PaymentOrder",
            });
            cache.evict({ id: normalizedId });
            cache.gc();
          });
        },
      })
        .then((reviewData) => {
          const allSucceeded =
            reviewData.data?.reviewPaymentOrders?.allSucceeded;

          if (allSucceeded) {
            setFetchFromActionSelect(false);

            refetchCalc({
              filters,
            }).catch((err) => {
              Sentry.captureException(err);
            });

            dispatchSuccess(
              `${review} was successful. These payments may require approval from other Roles.`,
            );
          } else {
            dispatchError(`${review} was unsuccessful for at least one payment order. Please refresh the page to \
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
      reviewPaymentOrdersMutation,
      dispatchError,
      dispatchSuccess,
      refetchCalc,
      filters,
    ],
  );

  const reviewAllPaymentOrdersFunc = useCallback(
    (
      queryFilters: ReviewPaymentOrdersFilterInput,
      total: number,
      review: string,
    ) => {
      bulkReviewPaymentOrdersMutation({
        variables: {
          input: {
            filters: {
              ...queryFilters,
            },
            paymentOrdersCount: total,
            reviewAction:
              review === "Approve"
                ? ReviewActionEnum.Approve
                : ReviewActionEnum.Deny,
          },
        },
      })
        .then((bulkReviewData) => {
          const errors =
            bulkReviewData?.data?.bulkReviewPaymentOrders?.errors ?? [];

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
    [bulkReviewPaymentOrdersMutation, dispatchError, dispatchSuccess],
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
      reviewAllPaymentOrdersFunc(
        { ...filters, status: PaymentOrder__StatusEnum.NeedsApproval },
        expectedTotalCount,
        actionName,
      );
      // (mattgmarcus) Don't setIsReviewing(false) so that you don't double click things as a user
    } else {
      reviewPaymentOrdersFunc(
        actionName,
        ids,
        filters.reviewAsGroupId as string,
        filters.reviewAsAdminOverride as boolean,
      );
    }
  }, [
    reviewAllPaymentOrdersFunc,
    confirmReviewState,
    filters,
    reviewPaymentOrdersFunc,
  ]);

  const onAction = useCallback(
    (actionName: string, ids: Array<string>, selectEverything: boolean) => {
      if (selectEverything || ids.length > 1) {
        setFetchFromActionSelect(true);

        setConfirmReviewState({
          ...confirmReviewState,
          actionName,
          ids,
          selectEverything,
        });

        refetchCalc({
          filters: {
            ...filters,
            id: selectEverything ? undefined : ids,
          },
        }).catch((err) => {
          Sentry.captureException(err);
        });

        setIsConfirmOpen(true);
      } else {
        setIsReviewing(true);
        reviewPaymentOrdersFunc(
          actionName,
          ids,
          filters.reviewAsGroupId as string,
          filters.reviewAsAdminOverride as boolean,
        );
      }
    },
    [reviewPaymentOrdersFunc, confirmReviewState, filters, refetchCalc],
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
    const { actionName, count, creditAmount, debitAmount } = confirmReviewState;

    return (
      <div>
        {`Please confirm that you would like to ${
          actionName === "Approve" ? "approve" : "deny"
        } ${count} payment \
         orders with the ${reviewAsGroupSelectedLabel as string} role. `}
        {creditAmount && debitAmount
          ? `The total credits are ${creditAmount}. The total debits are ${debitAmount}.`
          : "The total credits and debits could not be calculated because the payment orders have multiple currencies"}
      </div>
    );
  }

  const searchComponents = getApprovalsPaymentOrderSearchComponents(
    sequentialApprovalRulesEnabled as boolean,
    scopeByPendingMyApproval,
  );

  const exportDataParams: ExportDataParams = {
    params: {
      scope_by_pending_my_approval: scopeByPendingMyApproval,
      status: PaymentOrder__StatusEnum.NeedsApproval,
    },
  };

  return (
    <>
      <ApprovalsScopeSelector
        scopeByPendingMyApproval={scopeByPendingMyApproval}
        onReviewerScopeChange={onReviewerScopeChange}
      />
      <EntityTableView
        data={paymentOrders}
        dataMapping={dataMapping}
        loading={loading}
        actions={actions}
        styleMapping={styleMapping}
        disableActionButtons={
          isReviewing ||
          (!filters.reviewAsGroupId && !filters.reviewAsAdminOverride)
        }
        disableBulkActions={
          !filters.reviewAsGroupId && !filters.reviewAsAdminOverride
        }
        disableActionsHoverMessage="You must select an approving group to review"
        enableActions={enableActions}
        totalCount={confirmReviewState.totalCount}
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.paymentOrders?.pageInfo}
        resource={PAYMENT_ORDER}
        customizableColumns
        enableExportData
        exportDataParams={exportDataParams}
        initialShowSearchArea={false}
      />
      <ConfirmModal
        isOpen={isConfirmOpen && !calcLoading}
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

export default ApprovalsPaymentOrderListView;
