import React from "react";
import { startCase } from "lodash";
import { Drawer, Pill } from "~/common/ui-components";

import { getDrawerContent } from "~/common/utilities/getDrawerContent";

type RecordData = {
  id: string;
  [key: string]: unknown;
};

// Renders a polymorphic association as a link or a drawer,
// depending on the drawerEnabled and stackedDrawerEnabled flags.
export function createPolymorphicAssociation(
  record: RecordData,
  prefix: string,
  displayColumnId: string,
  drawerEnabled: boolean,
  stackedDrawerEnabled: boolean,
) {
  const path = record[`${prefix}Path`] as string;
  const id = record[`${prefix}Id`] as string;
  const type = record[`${prefix}Type`] as string;
  const associationLabel = `${startCase(type)} (${id})`;

  if (drawerEnabled) {
    const drawerContent = getDrawerContent(type, id);
    if (drawerContent) {
      return (
        <Drawer
          key={displayColumnId}
          trigger={
            <Pill className="associated-entity z-10" showTooltip>
              {associationLabel}
            </Pill>
          }
          path={path}
          stackedDrawerEnabled={stackedDrawerEnabled}
        >
          {getDrawerContent(type, id)}
        </Drawer>
      );
    }
  }

  return path ? <a href={path}>{associationLabel}</a> : associationLabel;
}
