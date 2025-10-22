import React, { useState } from "react";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import {
  Flow__PartyTypeEnum,
  useArchiveFlowMutation,
  useFlowsHomeQuery,
} from "../../../generated/dashboard/graphqlSchema";
import {
  ActionItem,
  ButtonClickEventTypes,
  ConfirmModal,
  DateTime,
  Popover,
  PopoverPanel,
  PopoverTrigger,
} from "../../../common/ui-components";
import Icon from "../../../common/ui-components/Icon/Icon";
import { useDispatchContext } from "../../MessageProvider";

const MAPPING = {
  name: "Name",
  flowAlias: "Alias",
  partyType: "Type",
  status: "Status",
  createdAt: "Created At",
  updatedAt: "Last Updated",
  actions: "",
};

function FlowsHome() {
  const { loading, data, error, refetch } = useFlowsHomeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const { dispatchError } = useDispatchContext();
  const [isConfirmArchiveOpen, setIsConfirmArchiveOpen] = useState(false);
  const [archiveId, setArchiveId] = useState("");
  const [archiveFlow] = useArchiveFlowMutation();
  const cancelArchiveFLow = () => {
    window.location.href = "/compliance/flows";
  };

  const onArchiveFlow = (flowId: string): void => {
    archiveFlow({
      variables: {
        input: { id: flowId },
      },
    })
      .then(({ data: response }) => {
        if (response?.archiveFlow?.errors) {
          dispatchError(response?.archiveFlow.errors.toString());
        } else {
          window.location.href = "/compliance/flows";
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const onEditFlow = (flowId: string, event: ButtonClickEventTypes): void => {
    handleLinkClick(`/compliance/flows/${flowId}/edit`, event);
  };

  const flowActions = (node: { id: string; name: string }): JSX.Element => (
    <div className="absolute right-12 z-auto -mt-3">
      <Popover>
        <PopoverTrigger
          className="border-none"
          buttonType="text"
          buttonHeight="small"
          hideFocusOutline
        >
          <div id={`${node.name}`}>
            <Icon
              iconName="more_horizontal"
              className="txt-gray-600"
              color="currentColor"
              size="s"
            />
          </div>
        </PopoverTrigger>
        <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
          <ActionItem
            onClick={(e: ButtonClickEventTypes) => {
              e.stopPropagation();
              onEditFlow(node.id, e);
            }}
          >
            <div id={`${node.name}`}>Edit</div>
          </ActionItem>
          <div className="my-1 h-0.5 w-full border-t border-gray-50" />
          <ActionItem
            onClick={(e: ButtonClickEventTypes) => {
              e.stopPropagation();
              setIsConfirmArchiveOpen(true);
              setArchiveId(node.id);
            }}
          >
            <div className="text-red-500" id={`${node.name}`}>
              Archive
            </div>
          </ActionItem>
        </PopoverPanel>
      </Popover>
    </div>
  );

  const flows =
    loading || !data || error
      ? []
      : data.flows.edges.map(({ node }) => ({
          ...node,
          status: node?.archivedAt ? "Archived" : "Live",
          createdAt: <DateTime timestamp={node?.createdAt} />,
          updatedAt: <DateTime timestamp={node?.updatedAt} />,
          actions: flowActions(node),
        }));

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  const createNewFlow = (
    partyType: Flow__PartyTypeEnum,
    event: ButtonClickEventTypes,
  ) => {
    handleLinkClick(`/compliance/flows/new?partyType=${partyType}`, event);
  };

  const formatPartyType = (partyType: Flow__PartyTypeEnum) =>
    partyType
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const newFlowButton = (
    <Popover>
      <PopoverTrigger buttonType="primary">
        Create Verification Flow
      </PopoverTrigger>
      <PopoverPanel
        className="reports-button-panel"
        anchorOrigin={{ horizontal: "right" }}
      >
        {Object.values(Flow__PartyTypeEnum).map((partyType) => (
          <ActionItem
            key={partyType}
            onClick={(event: ButtonClickEventTypes) =>
              createNewFlow(partyType, event)
            }
          >
            {formatPartyType(partyType)}
          </ActionItem>
        ))}
      </PopoverPanel>
    </Popover>
  );

  return (
    <>
      {isConfirmArchiveOpen && archiveId && (
        <ConfirmModal
          title="Archive Flow"
          isOpen={isConfirmArchiveOpen}
          setIsOpen={() => {
            setIsConfirmArchiveOpen(false);
            cancelArchiveFLow();
          }}
          confirmText="Archive Flow"
          confirmType="delete"
          onConfirm={() => {
            setIsConfirmArchiveOpen(false);
            onArchiveFlow(archiveId);
          }}
        >
          Are you sure you want to archive this flow? You cannot use this flow
          once you archive it.
        </ConfirmModal>
      )}
      <div className="flex w-full justify-end">{newFlowButton}</div>
      {/* stephane-mt: Hacky solution to align button. Should be replaced
      when the compliance views are overhauled or table controls are redesigned */}
      <div className="mt-[-50px]">
        <EntityTableView
          data={flows}
          dataMapping={MAPPING}
          loading={loading}
          customizableColumns
          onQueryArgChange={handleRefetch}
          cursorPagination={data?.flows?.pageInfo}
        />
      </div>
    </>
  );
}

export default FlowsHome;
