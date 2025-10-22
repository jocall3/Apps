import React, { useState } from "react";
import {
  useShareReportModalQuery,
  ReportingPermissionFragment,
  ReportingPermission__PermissionEnum,
  ReportingPermission__ResourceEnum,
  useUpsertReportingPermissionsMutation,
} from "../../generated/dashboard/graphqlSchema";
import UserGroupSelect from "./UserGroupSelect";
import { ConfirmModal, SelectField } from "../../common/ui-components";
import { useDispatchContext } from "../MessageProvider";

interface ShareReportModalProps {
  openModal: boolean;
  closeModal: () => void;
  reportId: string;
  initialReportingPermissions: ReportingPermissionFragment[];
}

const PERMISSION_OPTIONS = [
  { value: ReportingPermission__PermissionEnum.Read, label: "Viewer" },
  { value: ReportingPermission__PermissionEnum.None, label: "No Access" },
];

type Actor = ReportingPermissionFragment["actor"];

function getActorName(actor: Actor): string {
  switch (actor.typename) {
    case "OrganizationUser":
      return actor.user.name || actor.user.email;
    case "Group":
      return actor.name;
    default:
      return "";
  }
}

function getActorSubtext(actor: Actor): string {
  switch (actor.typename) {
    case "OrganizationUser":
      return actor.user.email;
    case "Group":
      return "Role";
    default:
      return "";
  }
}

function ShareReportModal({
  openModal,
  closeModal,
  reportId,
  initialReportingPermissions,
}: ShareReportModalProps) {
  const { dispatchError } = useDispatchContext();
  const [upsertReportingPermissions] = useUpsertReportingPermissionsMutation({
    refetchQueries: ["ShareReportModal"],
  });

  const [reportingPermissions, setReportingPermissions] = useState<
    ReportingPermissionFragment[]
  >(initialReportingPermissions);

  const saveFunc = () => {
    upsertReportingPermissions({
      refetchQueries: ["ReportDetailsTable"],
      variables: {
        input: {
          resourceId: reportId,
          resourceType: ReportingPermission__ResourceEnum.Report,
          input: reportingPermissions.map((reportingPermission) => ({
            permission: reportingPermission.permission,
            actorId: reportingPermission.actor.id,
            actorType: reportingPermission.actor.typename,
          })),
        },
      },
    })
      .then((response) => {
        const { errors = [] } = response.data?.upsertReportingPermissions || {};
        if (errors.length) {
          dispatchError(errors.toString());
        } else {
          closeModal();
        }
      })
      .catch(() => dispatchError("Sorry, could not update permissions"));
  };

  function onPermissionSelect(
    actor: Actor,
    permission: ReportingPermission__PermissionEnum,
  ) {
    setReportingPermissions(
      reportingPermissions.map((reportingPermission) => {
        if (reportingPermission.actor.id === actor.id) {
          return {
            ...reportingPermission,
            permission,
          };
        }
        return reportingPermission;
      }),
    );
  }

  function onSelectUserGroup(value: Actor) {
    if (
      reportingPermissions.some(
        (reportingPermission) => reportingPermission.actor.id === value.id,
      )
    ) {
      // already exists
      return;
    }
    const newReportingPermission: ReportingPermissionFragment = {
      id: value.id,
      actor: value,
      permission: ReportingPermission__PermissionEnum.Read,
    };

    setReportingPermissions([newReportingPermission, ...reportingPermissions]);
  }

  return (
    <ConfirmModal
      title="Manage Access"
      isOpen={openModal}
      setIsOpen={closeModal}
      confirmText="Save"
      onConfirm={saveFunc}
    >
      <div className="flex flex-col">
        <div className="pb-4 pr-4">
          <UserGroupSelect
            onChange={(value?: Actor) => value && onSelectUserGroup(value)}
          />
        </div>
        <div className="index-table table-permissions table w-full">
          <div className="table-body max-h-96 overflow-y-auto">
            {reportingPermissions.map(({ id, actor, permission }) => (
              <div key={id} className="index-table-row">
                <div className="table-entry flex flex-col">
                  <div className="flex-grow">{getActorName(actor)}</div>
                  <div className="flex-grow text-gray-600">
                    {getActorSubtext(actor)}
                  </div>
                </div>
                <div className="table-entry table-entry-allow-overflow max-w-3xs pr-4">
                  <SelectField
                    placeholder="Permission"
                    selectValue={permission}
                    options={PERMISSION_OPTIONS}
                    handleChange={(
                      value: ReportingPermission__PermissionEnum,
                    ) => onPermissionSelect(actor, value)}
                    required
                  />
                </div>
              </div>
            ))}
            <div className="h-28" />
          </div>
        </div>
      </div>
    </ConfirmModal>
  );
}

interface ShareReportModalLoaderProps {
  openModal: boolean;
  closeModal: () => void;
  reportId: string;
}

function ShareReportModalLoader({
  openModal,
  closeModal,
  reportId,
}: ShareReportModalLoaderProps) {
  const { loading, data } = useShareReportModalQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      resourceId: reportId,
      resourceType: ReportingPermission__ResourceEnum.Report,
    },
  });

  if (loading || !data) {
    return null;
  }

  return (
    <ShareReportModal
      openModal={openModal}
      closeModal={closeModal}
      reportId={reportId}
      initialReportingPermissions={data.reportingPermissions}
    />
  );
}

export default ShareReportModalLoader;
