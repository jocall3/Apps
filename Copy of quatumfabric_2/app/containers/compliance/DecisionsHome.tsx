import React, { useMemo } from "react";
import { dateSearchMapper } from "../../components/search/DateSearch";
import {
  DecisionableTypeEnum,
  Decision__ScoreEnum,
  Decision__StatusEnum,
  useDecisionsHomeQuery,
} from "../../../generated/dashboard/graphqlSchema";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import { DateTime } from "../../../common/ui-components";
import ComplianceStatusBadge from "../../components/compliance/ComplianceStatusBadge";
import RiskLevelIndicator from "../../components/compliance/RiskLevelIndicator";
import { DateRangeFormValues } from "../../../common/ui-components/DateRangeSelectField/DateRangeSelectField";
import {
  DecisionQueryFilter,
  getDecisionSearchComponents,
} from "../../../common/search_components/decisionSearchComponents";
import { DECISION } from "../../../generated/dashboard/types/resources";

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

interface DecisionsHomeProps {
  onFiltersChanged?: (filters: Record<string, unknown>) => void;
  canWrite?: boolean;
}

type DecisionsQueryFilterTypes = {
  decisionableType?: DecisionableTypeEnum;
  score?: Decision__ScoreEnum;
  status?: Decision__StatusEnum;
  createdAt?: DateRangeFormValues;
  metadata?: string;
};

function DecisionsHome({ onFiltersChanged, canWrite }: DecisionsHomeProps) {
  const { loading, data, error, refetch } = useDecisionsHomeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const transformQueryStringToFilters = (
    optionQuery: DecisionQueryFilter,
  ): DecisionsQueryFilterTypes => ({
    decisionableType: optionQuery.decisionable_type,
    status: optionQuery.status,
    score: optionQuery.score,
    metadata: JSON.stringify(optionQuery.metadata),
    createdAt: optionQuery.created_at,
  });

  const decisions = useMemo(
    () =>
      loading || !data || error
        ? []
        : data.decisions.edges.map(({ node }) => ({
            ...node,
            name: node?.bestName,
            type: node?.decisionableType?.replace(/([A-Z])/g, " $1").trim(),
            score: <RiskLevelIndicator riskLevel={node?.score || ""} />,
            status: <ComplianceStatusBadge status={node?.status} />,
            createdAt: <DateTime timestamp={node?.createdAt} />,
            updatedAt: <DateTime timestamp={node?.updatedAt} />,
          })),
    [loading, data, error],
  );

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: DecisionQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    const newFilters = transformQueryStringToFilters(query);

    if (onFiltersChanged !== undefined) {
      onFiltersChanged(query);
    }

    await refetch({
      ...newFilters,
      createdAt: dateSearchMapper(newFilters.createdAt),
      ...cursorPaginationParams,
    });
  };

  const searchComponents = getDecisionSearchComponents(
    canWrite === undefined ? undefined : !canWrite,
  );

  return (
    <div className="mt-4">
      <EntityTableView
        data={decisions}
        dataMapping={MAPPING}
        styleMapping={STYLE_MAPPING}
        resource={DECISION}
        disableMetadata
        loading={loading}
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
        customizableColumns
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.decisions?.pageInfo}
        enableExportData={onFiltersChanged === undefined}
      />
    </div>
  );
}

export default DecisionsHome;
