import React from "react";
import { ROLE_PERMISSION_MAPPING } from "../../constants/index";
import { Icon } from "../../../common/ui-components";

export const renderPermission = (permission: string) => {
  let permissionIcon: React.ReactNode;
  switch (permission) {
    case ROLE_PERMISSION_MAPPING.manage:
    case ROLE_PERMISSION_MAPPING.manage_review:
    case ROLE_PERMISSION_MAPPING.review_edit:
      permissionIcon = (
        <Icon
          size="s"
          iconName="checkmark_circle"
          className="text-green-500"
          color="currentColor"
        />
      );
      break;
    case ROLE_PERMISSION_MAPPING.per_account:
      permissionIcon = (
        <Icon
          size="s"
          iconName="checkmark_circle"
          className="text-yellow-300"
          color="currentColor"
        />
      );
      break;
    case ROLE_PERMISSION_MAPPING.read:
    case ROLE_PERMISSION_MAPPING.full_read:
    case ROLE_PERMISSION_MAPPING.partial_read:
      permissionIcon = (
        <Icon
          size="s"
          iconName="visible"
          className="text-gray-300"
          color="currentColor"
        />
      );
      break;
    case ROLE_PERMISSION_MAPPING.none:
      permissionIcon = (
        <Icon
          size="s"
          iconName="remove_circle"
          className="text-gray-300"
          color="currentColor"
        />
      );
      break;
    default:
      break;
  }
  return (
    <div className="flex items-center gap-2 break-normal">
      {permissionIcon}
      {permission}
    </div>
  );
};
