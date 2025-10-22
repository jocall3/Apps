import React, { useState } from "react";
import moment from "moment-timezone";
import {
  useBlockAllowEntitiesViewQuery,
  BlockAllowEntityActionsEnum,
  BlockAllowEntityTypesEnum,
  BlockAllowEntity,
  useDeleteBlockAllowEntityMutation,
} from "../../../generated/dashboard/graphqlSchema";
import {
  IndexTable,
  Button,
  ConfirmModal,
  Icon,
  Popover,
  PopoverTrigger,
  PopoverPanel,
  ActionItem,
  SectionNavigator,
} from "../../../common/ui-components";
import SearchContainer from "../SearchContainer";
import {
  FilterElements,
  BlockAllowEntityDataMap,
  QueryType,
  getBlockAllowEntitiesSearchComponents,
} from "../../../common/search_components/blockAllowEntitiesSearchComponents";
import CreateBlockAllowEntityModal from "./CreateBlockAllowEntityModal";
import { useDispatchContext } from "../../MessageProvider";

const MAPPING = {
  type: "Type",
  value: "Value",
  expiry: "Expiration Date",
  block_allow_entity_link: "",
};

const SECTIONS = {
  block: "Block",
  allow: "Allow",
};

const INITIAL_QUERY: QueryType = {
  action: BlockAllowEntityActionsEnum.Block,
  limit: 25,
};

const INITIAL_DELETE_VALUES: FilterElements = {};

export const BLOCKLIST_FORMATTED_TYPES = {
  user_id: "Counterparty ID",
  email: "Email",
  device_id: "Device ID",
  ip: "IP",
  phone: "Phone",
  tax_id: "Tax ID",
  bank_account: "Bank Account",
  beneficial_owner: "Beneficial Owner",
};

function BlockAllowEntitiesHome() {
  const [query, setQuery] = useState<QueryType>(INITIAL_QUERY);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleteValues, setDeleteValues] = useState<FilterElements>(
    INITIAL_DELETE_VALUES,
  );

  const { dispatchError } = useDispatchContext();
  const [deleteBlockAllowEntity] = useDeleteBlockAllowEntityMutation();

  const searchComponents = getBlockAllowEntitiesSearchComponents();

  const onDeleteBlockAllowEntity = (
    type: BlockAllowEntityTypesEnum,
    value: string,
  ): void => {
    deleteBlockAllowEntity({
      variables: {
        input: {
          entityType: type,
          value,
          action: query.action,
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.deleteBlockAllowEntity?.errors) {
          dispatchError(response?.deleteBlockAllowEntity.errors.toString());
        } else {
          window.location.href = "/compliance/block_allow_entities";
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const { data, loading, error } = useBlockAllowEntitiesViewQuery({
    variables: {
      action: query.action,
      limit: query.limit,
      nextCursor: query.nextCursor,
      entityType: query.type,
      value: query.value,
    },
  });

  function renderblockAllowEntityLink(blockAllowEntity: BlockAllowEntity) {
    const { type, value } = blockAllowEntity;
    return (
      <div className="absolute right-12 z-auto -mt-4">
        <Popover>
          <PopoverTrigger className="border-none bg-opacity-0">
            <Icon
              size="s"
              iconName="more_horizontal"
              className="text-gray-600"
              color="currentColor"
            />
          </PopoverTrigger>
          <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
            {(renderProps: { close: () => void }) => (
              <ActionItem
                key="delete"
                onClick={() => {
                  setDeleteValues({
                    type,
                    value,
                  });
                  setIsConfirmDeleteOpen(true);
                  renderProps.close();
                }}
              >
                Delete
              </ActionItem>
            )}
          </PopoverPanel>
        </Popover>
      </div>
    );
  }

  function MapBlockAllowListEntities(element: BlockAllowEntity) {
    const expiry = moment.tz(element.expiry, "UTC").format("MM-DD-YYYY");
    const formattedType = BLOCKLIST_FORMATTED_TYPES[element.type];

    return {
      type: formattedType,
      value: element.value,
      expiry,
      block_allow_entity_link: renderblockAllowEntityLink(element),
    };
  }

  const lastIndex =
    loading ||
    error ||
    !data ||
    !data.blockAllowEntities ||
    data.blockAllowEntities.length === 0
      ? null
      : data.blockAllowEntities.length - 1;

  const lastId = !lastIndex ? null : data?.blockAllowEntities[lastIndex].id;
  const nextCursor = lastId ? +lastId : undefined;

  const blockAllowEntities: BlockAllowEntityDataMap[] =
    loading || !data || error || !data.blockAllowEntities
      ? []
      : data.blockAllowEntities.map(MapBlockAllowListEntities);

  return (
    <>
      <div className="flex justify-between">
        <div className="mt-2 max-w-md text-gray-600">
          Blocklists and allowlists affect risk scores for KYC user onboarding
          and transaction monitoring decisions.&nbsp;
          <a
            href="https://docs.moderntreasury.com/docs/blocklist-allowlist"
            target="_blank"
            rel="noreferrer"
            className="text-blue-500"
          >
            Learn more
          </a>
        </div>
        <Button buttonType="primary" onClick={() => setIsCreateModalOpen(true)}>
          <Icon iconName="add" color="white" />
          Add New
        </Button>
      </div>
      {isConfirmDeleteOpen && deleteValues && (
        <ConfirmModal
          title={`Remove from the ${query.action}list`}
          isOpen={isConfirmDeleteOpen}
          setIsOpen={() => {
            setIsConfirmDeleteOpen(false);
            setDeleteValues(INITIAL_DELETE_VALUES);
          }}
          confirmText="Delete Entity"
          confirmType="delete"
          onConfirm={() => {
            setIsConfirmDeleteOpen(false);
            if (deleteValues?.type && deleteValues?.value) {
              onDeleteBlockAllowEntity(deleteValues?.type, deleteValues?.value);
            }
          }}
        >
          Are you sure you want to remove the following entry from the{" "}
          {query.action}list? This operation cannot be undone.
        </ConfirmModal>
      )}
      {isCreateModalOpen && (
        <CreateBlockAllowEntityModal
          isOpen={isCreateModalOpen}
          setCloseModal={setIsCreateModalOpen}
          action={query.action}
        />
      )}
      <SectionNavigator
        sections={SECTIONS}
        currentSection={query.action}
        onClick={(section: string) => {
          if (section === "block") {
            setQuery({ ...query, action: BlockAllowEntityActionsEnum.Block });
          } else {
            setQuery({ ...query, action: BlockAllowEntityActionsEnum.Allow });
          }
        }}
      />
      <SearchContainer
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
        query={query}
        updateQuery={(filterUpdate: FilterElements) => {
          setQuery({ ...query, ...filterUpdate });
        }}
      />
      <IndexTable
        enableActions
        dataMapping={MAPPING}
        data={blockAllowEntities}
      />
      <div className="pagination-row flex">
        <div className="pagination-count">
          <div className="entity-count-container">
            <span className="entity-count">
              <Popover>
                <PopoverTrigger>{query.limit}</PopoverTrigger>
                <PopoverPanel anchorOrigin={{ vertical: "top" }}>
                  {(renderProps: { close: () => void }) => (
                    <>
                      {[25, 50, 100].map((perPage) => (
                        <ActionItem
                          key={`perPagePagination_${perPage}`}
                          onClick={() => {
                            setQuery({ ...query, limit: perPage });
                            renderProps.close();
                          }}
                        >
                          {perPage}
                        </ActionItem>
                      ))}
                    </>
                  )}
                </PopoverPanel>
              </Popover>
            </span>
          </div>
        </div>
        <div className="pagination-nav ml-2 self-center">
          <div className="flex" role="group">
            <div className="pr-1">
              <Button
                id="btn-nav-prev"
                disabled={query.nextCursor === undefined}
                onClick={() => setQuery({ ...query, nextCursor: undefined })}
              >
                <Icon iconName="arrow_backward" color="#A6ADB6" />
              </Button>
            </div>
            <Button
              id="btn-nav-next"
              onClick={() => setQuery({ ...query, nextCursor })}
              disabled={
                !data || !data.blockAllowEntities
                  ? true
                  : data.blockAllowEntities.length < query.limit
              }
            >
              <Icon iconName="chevron_right" color="#A6ADB6" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default BlockAllowEntitiesHome;
