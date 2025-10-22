import React, { useMemo, useState } from "react";
import * as Sentry from "@sentry/browser";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { dateSearchMapper } from "../../components/search/DateSearch";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import { parse } from "../../../common/utilities/queryString";
import {
  useCasesHomeQuery,
  Decision__ScoreEnum,
  Case__StatusEnum,
  Decision__StatusEnum,
  DecisionableTypeEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { DateTime } from "../../../common/ui-components";
import ComplianceStatusBadge from "../../components/compliance/ComplianceStatusBadge";
import RiskLevelIndicator from "../../components/compliance/RiskLevelIndicator";
import { DateRangeFormValues } from "../../../common/ui-components/DateRangeSelectField/DateRangeSelectField";
import {
  CaseQueryFilter,
  getCaseSearchComponents,
} from "../../../common/search_components/caseSearchComponents";
import { CASE } from "../../../generated/dashboard/types/resources";
import ApprovalsScopeSelector from "../../components/ApprovalsScopeSelector";

const MAPPING = {
  name: "Name",
  type: "Type",
  score: "Risk Level",
  createdAt: "Created At",
  updatedAt: "Last Updated",
  status: "Status",
};

const STYLE_MAPPING = {
  id: "table-entry-wide",
  status: "!py-1",
};

type CasesQueryFilterTypes = {
  decisionableType?: DecisionableTypeEnum;
  caseableScore?: Decision__ScoreEnum;
  caseableStatus?: Decision__StatusEnum;
  scopeByPendingMyApproval?: boolean | null;
  status?: Case__StatusEnum;
  createdAt?: DateRangeFormValues;
  metadata?: string;
};

interface CasesHomeProps {
  onFiltersChanged?: (filters: Record<string, unknown>) => void;
  canWrite?: boolean;
  hideApprovalSelectors?: boolean;
}

function CasesHome({
  onFiltersChanged,
  canWrite,
  hideApprovalSelectors,
}: CasesHomeProps) {
  let { scopeByPendingMyApproval: initialScopeByPendingMyApproval } = parse(
    window.location.search,
  );

  if (hideApprovalSelectors) {
    initialScopeByPendingMyApproval = "false";
  }

  const [scopeByPendingMyApproval, setScopeByPendingMyApproval] = useState<
    boolean | null
  >(
    initialScopeByPendingMyApproval !== undefined
      ? initialScopeByPendingMyApproval === "true"
      : true,
  );

  const [filters, setFilters] = useState<CasesQueryFilterTypes>({});

  const { loading, data, error, refetch } = useCasesHomeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
      status: scopeByPendingMyApproval ? Case__StatusEnum.Opened : undefined,
      scopeByPendingMyApproval,
    },
  });

  const transformQueryStringToFilters = (
    optionQuery: CaseQueryFilter,
  ): CasesQueryFilterTypes => ({
    decisionableType: optionQuery.decisionable_type,
    status: optionQuery.status,
    caseableStatus: optionQuery.caseable_status,
    caseableScore: optionQuery.caseable_score,
    metadata: JSON.stringify(optionQuery.metadata),
    createdAt: optionQuery.created_at,
  });

  const cases = useMemo(
    () =>
      loading || !data || error
        ? []
        : data.cases.edges.map(({ node }) => ({
            ...node,
            name: node?.caseable?.bestName,
            type: node?.caseable?.decisionableType
              ?.replace(/([A-Z])/g, " $1")
              .trim(),
            score: <RiskLevelIndicator riskLevel={node?.caseable?.score} />,
            status: <ComplianceStatusBadge status={node?.caseable?.status} />,
            createdAt: <DateTime timestamp={node?.createdAt} />,
            updatedAt: <DateTime timestamp={node?.updatedAt} />,
          })),
    [loading, data, error],
  );

  const onReviewerScopeChange = (
    newScopeByPendingMyApproval: boolean | null,
  ): void => {
    setScopeByPendingMyApproval(newScopeByPendingMyApproval);

    const newFilters = {
      ...filters,
      status: newScopeByPendingMyApproval ? Case__StatusEnum.Opened : undefined,
      scopeByPendingMyApproval: newScopeByPendingMyApproval,
    };
    setFilters(newFilters);

    refetch({
      ...newFilters,
      createdAt: dateSearchMapper(filters.createdAt),
    }).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: CaseQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    const newFilters = transformQueryStringToFilters(query);

    setFilters(newFilters);

    if (onFiltersChanged !== undefined) {
      onFiltersChanged(query);
    }

    await refetch({
      ...newFilters,
      ...cursorPaginationParams,
      createdAt: dateSearchMapper(newFilters.createdAt),
      status: scopeByPendingMyApproval ? Case__StatusEnum.Opened : undefined,
    });
  };

  const searchComponents = getCaseSearchComponents(
    scopeByPendingMyApproval,
    canWrite === undefined ? undefined : !canWrite,
  );

  return (
    <>
      {!hideApprovalSelectors && (
        <div className="max-w-lg">
          <ApprovalsScopeSelector
            scopeByPendingMyApproval={scopeByPendingMyApproval}
            onReviewerScopeChange={onReviewerScopeChange}
          />
        </div>
      )}
      <EntityTableView
        data={cases}
        dataMapping={MAPPING}
        styleMapping={STYLE_MAPPING}
        loading={loading}
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
        customizableColumns
        resource={CASE}
        disableMetadata
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.cases?.pageInfo}
        enableExportData={onFiltersChanged === undefined}
      />
    </>
  );
}

export default CasesHome;
