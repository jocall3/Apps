import React, { ReactNode } from "react";
import { Button, Drawer } from "../../common/ui-components";
import DrawerState from "../../common/ui-components/Drawer/DrawerState";
import { useInternalToolsVisibilityQuery } from "../../generated/dashboard/graphqlSchema";

function InternalTool({ children }: { children?: ReactNode }) {
  const showTools =
    useInternalToolsVisibilityQuery().data?.internalToolsVisibility;

  if (showTools) {
    const internalToolsButton = (
      <Button className="w-21 fixed bottom-[27px] right-[72px] z-40 h-10 rounded-full border border-gray-200 bg-white shadow">
        Internal Tools
      </Button>
    );
    if (DrawerState.isDrawerOpen) {
      DrawerState.hideDrawer();
    }
    return <Drawer trigger={internalToolsButton}>{children}</Drawer>;
  }
  return null;
}

export default InternalTool;
