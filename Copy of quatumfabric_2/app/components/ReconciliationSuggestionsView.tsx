import React, { useState, SyntheticEvent, useCallback } from "react";
import ReactTooltip from "react-tooltip";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import {
  Button,
  ConfirmModal,
  FieldGroup,
  Icon,
  Label,
  MTContainer,
} from "../../common/ui-components";
import FormContainer from "../../common/ui-components/FormContainer/FormContainer";
import useErrorBanner from "../../common/utilities/useErrorBanner";
import {
  MatchResultInput,
  useDeleteReconciliationSuggestionMutation,
  useInternalToolsVisibilityQuery,
  useReconcileReconciliationSuggestionsMutation,
  useReconciliationSuggestionsViewQuery,
  useStrategiesQuery,
} from "../../generated/dashboard/graphqlSchema";
import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import CreateReconciliationSuggestionForm from "./CreateReconciliationSuggestionForm";
import { FormikErrorMessage, FormikInputField } from "../../common/formik";
import DatabaseReconciliationStrategy from "./DatabaseReconciliationStrategy";
import ReconciliationStrategy from "./ReconciliationStrategy";
import colors from "~/common/styles/colors";

const cannotManuallyReconcileMessage =
  "The above reconciliation suggestion amounts do not match the transaction amount.";

const validateManualReason = Yup.object({
  manualReason: Yup.string().required("Manual Reason is required"),
});
interface ReconciliationSuggestionsViewProps {
  transactionId: string;
  transactionReconciled: boolean;
}

const RECON_SUGGESTION_DATA_MAPPING = {
  transactableId: "Transactable ID",
  transactablePath: "Link",
  transactableAmount: "Amount",
  transactableTypePretty: "Type",
  transactionLineItemType: "Line Item Type",
  actorName: "Created By",
  actions: "Actions",
};

function ReconciliationSuggestionsView({
  transactionId,
  transactionReconciled,
}: ReconciliationSuggestionsViewProps) {
  const { loading, data, error, refetch } =
    useReconciliationSuggestionsViewQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        first: INITIAL_PAGINATION.perPage,
        transactionId,
      },
    });

  const flashError = useErrorBanner();

  const [deleteReconciliationSuggestion, { loading: deleting }] =
    useDeleteReconciliationSuggestionMutation({
      refetchQueries: ["ReconciliationSuggestionsView"],
    });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [reconcileTransaction, { loading: reconciling }] =
    useReconcileReconciliationSuggestionsMutation();

  const [manualReconciliationReason, setManualReconciliationReason] =
    useState("");

  const handleDeleteReconciliationSuggestion = (
    e: SyntheticEvent,
    id: string,
  ) => {
    e.stopPropagation();
    deleteReconciliationSuggestion({
      variables: { input: { id } },
    })
      .then((response) => {
        const { errors = [] } =
          response.data?.deleteReconciliationSuggestion || {};
        if (errors.length) {
          flashError(errors[0]);
        }
      })
      .catch((err: Error) => {
        flashError(err.message);
      });
  };

  const handleReconcileTransaction = () => {
    reconcileTransaction({
      variables: { input: { transactionId, manualReconciliationReason } },
    })
      .then((response) => {
        const { errors = [] } =
          response.data?.reconcileReconciliationSuggestions || {};
        if (errors.length) {
          flashError(errors[0]);
        } else {
          window.location.href = `/transactions/${transactionId}`;
        }
      })
      .catch((err: Error) => {
        flashError(err.message);
      })
      .finally(() => {
        setIsModalOpen(false);
      });
  };

  const reconSuggestions =
    loading || !data || error
      ? []
      : data.reconciliationSuggestions.edges.map(({ node }) => ({
          ...node,
          path: node?.transactablePath,
          actions: (
            <div className="flex">
              <Button
                buttonType="destructive"
                disabled={loading || reconciling || deleting}
                onClick={(e: SyntheticEvent) =>
                  handleDeleteReconciliationSuggestion(e, node.id)
                }
              >
                Delete
              </Button>
            </div>
          ),
        }));

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  const [overrideMatchers, setOverrideMatchers] = useState<MatchResultInput[]>(
    [],
  );
  const [newStrategyToggle, setNewStrategyToggle] = useState<boolean>(false);

  const { data: strategyData, refetch: strategyRefetch } = useStrategiesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      transactionId,
      matcherOverrides: overrideMatchers,
      defaultStrategy: newStrategyToggle,
    },
  });

  const updateMatcherState = useCallback((state: MatchResultInput[]) => {
    setOverrideMatchers(state);
  }, []);

  const showInternalTools =
    useInternalToolsVisibilityQuery().data?.internalToolsVisibility;

  if (!showInternalTools) {
    return null;
  }

  return (
    <MTContainer>
      <ConfirmModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        title="Are you sure you want to reconcile this transaction?"
        confirmText="Reconcile"
        cancelText="Cancel"
        onConfirm={handleReconcileTransaction}
        confirmDisabled={loading || reconciling || deleting}
        cancelDisabled={loading || reconciling || deleting}
      />
      <div className="mb-8">
        <FormContainer>
          <CreateReconciliationSuggestionForm
            transactionId={transactionId}
            refetchStrategies={strategyRefetch}
          />
        </FormContainer>
      </div>
      <EntityTableView
        data={reconSuggestions}
        dataMapping={RECON_SUGGESTION_DATA_MAPPING}
        loading={loading}
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.reconciliationSuggestions?.pageInfo}
        disableQueryURLParams
      />
      {data?.canManuallyReconcileTransaction ? (
        <Formik
          initialValues={{ manualReason: "" }}
          onSubmit={({ manualReason }, actions) => {
            setManualReconciliationReason(manualReason);
            setIsModalOpen(true);
            actions.resetForm();
            actions.setSubmitting(false);
          }}
          validationSchema={validateManualReason}
        >
          {({ isSubmitting }) => (
            <Form>
              <FieldGroup>
                <Label id="manualReason">Manual Reconciliation Reason</Label>
                <Field
                  id="manualReason"
                  name="manualReason"
                  component={FormikInputField}
                />
                <FormikErrorMessage name="manualReason" />
              </FieldGroup>
              <Button
                buttonType="primary"
                isSubmit
                disabled={isSubmitting || loading || reconciling}
              >
                Reconcile Transaction
              </Button>
            </Form>
          )}
        </Formik>
      ) : (
        <>
          <span data-tip={cannotManuallyReconcileMessage}>
            <Button buttonType="primary" disabled>
              Reconcile Transaction
            </Button>
          </span>
          <ReactTooltip
            multiline
            data-place="top"
            data-type="dark"
            data-effect="float"
            delayShow={500}
          />
        </>
      )}

      <div className="mt-2 rounded-lg border pb-2">
        <div className="flex w-full justify-center rounded-t-lg bg-mist-600 py-2">
          <Icon
            className="self-center text-gray-25"
            iconName="money_vs"
            color="currentColor"
          />
          <Label className="flex w-full justify-center px-2 text-xl text-gray-25">
            Reconciliation Strategies
          </Label>
          <Icon
            className="self-center text-gray-25"
            iconName="money_vs"
            color="currentColor"
          />
        </div>

        <div className="flex justify-center pt-6">
          <Label className="mr-2 self-center text-lg font-light">
            View and edit strategies below, or
          </Label>
          <Button
            className="flex border border-green-600 bg-green-500 font-medium text-white hover:border-green-700 hover:bg-green-600 focus:border-transparent focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-green-900 disabled:text-gray-300 disabled:opacity-50"
            disabled={
              !data?.reconciliationSuggestions?.edges?.length &&
              !transactionReconciled
            }
            onClick={() => setNewStrategyToggle(true)}
            title={
              data?.canManuallyReconcileTransaction
                ? undefined
                : "To create a new strategy, specify above which payments this transaction should reconcile to"
            }
          >
            <Icon
              iconName="add"
              color={
                data?.canManuallyReconcileTransaction
                  ? colors.white
                  : colors.gray["300"]
              }
            />
            Create A New Strategy
          </Button>
        </div>
        <Label className="mr-2 mt-2 flex w-full justify-center self-center text-sm font-light italic">
          No changes will be saved until submitted and reviewed
        </Label>
        {strategyData?.strategies?.strategies?.map((strategy) =>
          strategy.databaseStrategy ? (
            <div>
              <DatabaseReconciliationStrategy
                key={strategy.name}
                strategy={strategy}
                transactionId={transactionId}
              />
              <div>
                {strategy.suggestedChanges &&
                  strategy.suggestedChanges.map((change, index) => (
                    <DatabaseReconciliationStrategy
                      key={`${change.name}${index}`}
                      strategy={change}
                      transactionId={transactionId}
                    />
                  ))}
              </div>
            </div>
          ) : (
            <ReconciliationStrategy
              key={strategy.name}
              strategy={strategy}
              callback={updateMatcherState}
              overrideMatchers={overrideMatchers}
            />
          ),
        )}
      </div>
    </MTContainer>
  );
}

export default ReconciliationSuggestionsView;
