import React, { useEffect } from "react";
import { useKBar, VisualState } from "kbar";
import NavigationLink from "../../components/NavigationLink";
import { QUICK_SWITCH } from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";

enum QuickSwitchOpen {
  Clicked = "clicked",
  HotKey = "hot_key",
}

interface QuickSwitchNavigationLinkProps {
  collapsed?: boolean;
  srOnly?: boolean;
  setCollapsedPreviewSection: (section: string | null) => void;
}

function QuickSwitchNavigationLink({
  collapsed,
  srOnly,
  setCollapsedPreviewSection,
}: QuickSwitchNavigationLinkProps) {
  const { query } = useKBar();
  const { showing } = useKBar((state) => ({
    showing: state.visualState === VisualState.showing,
  }));

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k" && !showing) {
        trackEvent(null, QUICK_SWITCH.QUICK_SWITCH_OPENED, {
          type: QuickSwitchOpen.HotKey,
        });
      }
    };

    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [showing]);

  return (
    <NavigationLink
      collapsed={!!collapsed}
      srOnly={srOnly}
      link={{
        text: "Quick Switch",
        icon: "search",
        path: "",
        onClickOverride: () => {
          query.toggle();
          trackEvent(null, QUICK_SWITCH.QUICK_SWITCH_OPENED, {
            type: QuickSwitchOpen.Clicked,
          });
        },
        rightText: !collapsed ? "⌘K" : "",
      }}
      alwaysExpanded={false}
      setCollapsedPreviewSection={() => setCollapsedPreviewSection(null)}
      collapsedPreviewSection={null}
    />
  );
}

export default QuickSwitchNavigationLink;
