import React, { useState } from "react";
import { startCase } from "lodash";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import sectionWithNavigator from "../sectionWithNavigator";
import {
  useArchiveFlowMutation,
  useFlowViewQuery,
  VendorCheckEnum,
  BeneficialOwnersVendorCheckEnum,
} from "../../../generated/dashboard/graphqlSchema";
import {
  Badge,
  BadgeType,
  ButtonClickEventTypes,
  ConfirmModal,
  CopyableText,
  DateTime,
  KeyValueTable,
  KeyValueTableSkeletonLoader,
} from "../../../common/ui-components";
import { useDispatchContext } from "../../MessageProvider";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

const SECTIONS = {
  flowDetails: "Flow Details",
};

const FLOW_DETAILS_DATA_MAPPING = {
  flowId: "Flow ID",
  name: "Name",
  flowAlias: "Alias",
  partyType: "Type",
  createdAt: "Created At",
  updatedAt: "Last Updated At",
  archivedAt: "Archived At",
  vendorChecks: "Vendor Checks",
  beneficialOwnersVendorChecks: "Beneficial Owners Vendor Checks",
};

interface FlowViewProps {
  currentSection: string;
  setCurrentSection: (section: string) => void;
  match: { params: { flowId: string } };
}

function FlowView({
  currentSection,
  setCurrentSection,
  match: {
    params: { flowId },
  },
}: FlowViewProps) {
  const { loading, data } = useFlowViewQuery({ variables: { id: flowId } });

  let content;
  switch (currentSection) {
    case "flowDetails":
      content = (
        <>
          {(loading || !data) && (
            <KeyValueTableSkeletonLoader
              dataMapping={FLOW_DETAILS_DATA_MAPPING}
            />
          )}
          {!loading && data && (
            <KeyValueTable
              data={{
                ...data?.flow,
                flowId: data?.flow?.id,
                flowAlias: (
                  <CopyableText text={data?.flow?.flowAlias}>
                    {data?.flow?.flowAlias}
                  </CopyableText>
                ),
                createdAt: data?.flow?.createdAt ? (
                  <DateTime timestamp={data?.flow?.createdAt} />
                ) : null,
                updatedAt: data?.flow?.updatedAt ? (
                  <DateTime timestamp={data?.flow?.updatedAt} />
                ) : null,
                archivedAt: data?.flow?.archivedAt ? (
                  <DateTime timestamp={data?.flow?.archivedAt} />
                ) : null,
                vendorChecks: (
                  <ul>
                    {data?.flow?.currentFlowConfiguration?.vendorChecks.map(
                      (vendorCheck: VendorCheckEnum) => (
                        <li>
                          {vendorCheck === VendorCheckEnum.Sanction
                            ? "Sanctions"
                            : startCase(vendorCheck as string)}
                        </li>
                      ),
                    )}
                  </ul>
                ),
                beneficialOwnersVendorChecks: (
                  <ul>
                    {data?.flow?.currentFlowConfiguration?.beneficialOwnersVendorChecks.map(
                      (vendorCheck: BeneficialOwnersVendorCheckEnum) => (
                        <li>{startCase(vendorCheck)}</li>
                      ),
                    )}
                  </ul>
                ),
              }}
              dataMapping={FLOW_DETAILS_DATA_MAPPING}
            />
          )}
        </>
      );
      break;
    default:
      content = null;
      break;
  }

  const { dispatchError } = useDispatchContext();
  const [isConfirmArchiveOpen, setIsConfirmArchiveOpen] = useState(false);
  const [archiveFlow] = useArchiveFlowMutation();
  const onArchiveFlow = (): void => {
    archiveFlow({
      variables: {
        input: { id: flowId },
      },
    })
      .then(({ data: response }) => {
        if (response?.archiveFlow?.errors) {
          dispatchError(response?.archiveFlow.errors.toString());
        } else {
          window.location.reload();
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const actions = (
    <Badge
      text="Actions"
      actions={[
        {
          label: "Edit",
          onClick: (event: ButtonClickEventTypes): void => {
            handleLinkClick(
              `/compliance/flows/${data?.flow?.id ?? ""}/edit`,
              event,
            );
          },
        },
        {
          label: "Archive",
          onClick: (): void => {
            setIsConfirmArchiveOpen(true);
          },
        },
      ]}
      type={BadgeType.Default}
      disabled={!!data?.flow?.archivedAt}
    />
  );

  return (
    <PageHeader
      action={data?.flow && actions}
      currentSection={currentSection}
      hideBreadCrumbs
      title={data?.flow?.name as string}
      sections={SECTIONS}
      setCurrentSection={setCurrentSection}
    >
      {isConfirmArchiveOpen && (
        <ConfirmModal
          title="Archive Flow"
          isOpen={isConfirmArchiveOpen}
          setIsOpen={() => {
            setIsConfirmArchiveOpen(false);
          }}
          confirmText="Archive Flow"
          confirmType="delete"
          onConfirm={() => {
            setIsConfirmArchiveOpen(false);
            onArchiveFlow();
          }}
        >
          Are you sure you want to archive this flow? You cannot use this flow
          once you archive it.
        </ConfirmModal>
      )}
      {content}
    </PageHeader>
  );
}

export default sectionWithNavigator(FlowView, "flowDetails");
