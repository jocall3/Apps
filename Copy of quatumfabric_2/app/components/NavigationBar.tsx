import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { matchPath } from "react-router";
import resolveConfig from "tailwindcss/resolveConfig";
import { debounce } from "lodash";
import Gon from "~/common/utilities/gon";
import { Clickable, Icon } from "~/common/ui-components";
import LogoModernTreasurySymbol from "~/common/ui-components/Assets/LogoModernTreasurySymbol";
import { cn } from "~/common/utilities/cn";
import hiddenNavbarRoutes from "~/common/utilities/hiddenNavbarRoutes";
import {
  ViewDocumentTypeEnum,
  useUpsertViewDocumentMutation,
} from "~/generated/dashboard/graphqlSchema";
import SettingsNavigationMenu from "./navigation_bar/SettingsNavigationMenu";
import RootNavigationMenu from "./navigation_bar/RootNavigationMenu";
import { LinkType } from "./NavigationLink";
import tailwindConfig from "../../../../../tailwind.config";

const fullConfig = resolveConfig(tailwindConfig);

const INITIAL_MENU = "initial";
const ROOT_MENU = "root";
const SETTINGS_MENU = "settings";
type CurrentNavigationMenu = "root" | "settings";

function navigationRenderStyle(navBar): CurrentNavigationMenu {
  if (
    SETTINGS_MENU === navBar ||
    (navBar === INITIAL_MENU && window.location.pathname.includes("/settings/"))
  ) {
    return SETTINGS_MENU;
  }
  return ROOT_MENU;
}

type NavigationBarProps = {
  onLogoutClick: () => void;
  organizationName: string;
  navigationLinks: {
    primary_links: Array<LinkType>;
    secondary_links: Array<LinkType>;
    tertiary_links: Array<LinkType>;
    settings_links: Array<LinkType>;
  };
  toggleLiveMode: () => void;
  isOrganizationLive: boolean;
  onGhostLogoutClick: () => void;
  isGhosting: boolean;
};

function useHideNavbar() {
  const location = useLocation();
  return hiddenNavbarRoutes.some((path) => {
    const match = matchPath(location.pathname, {
      path,
      exact: true,
      strict: false,
    });
    return match !== null;
  });
}

function NavigationBar(props: NavigationBarProps) {
  const {
    ui: { navBarView },
  } = Gon.gon;
  const [navBar, setNavBar] = useState(INITIAL_MENU);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [isNavCollapsed, setIsNavCollapsed] = useState(
    navBarView ? navBarView.collapsed : false,
  );
  const [collapsedPreviewSection, setCollapsedPreviewSection] = useState<
    string | null
  >(null);
  const [upsertViewDocument] = useUpsertViewDocumentMutation();

  // Since the mobile nav uses the same UI as the regular nav,
  // we need to un-collapse the navbar when the mobile nav is active.
  useEffect(() => {
    window.addEventListener(
      "resize",
      debounce(() => {
        if (
          window.innerWidth <=
          parseInt(fullConfig.theme.screens["mint-md"] as string, 10)
        ) {
          setIsNavCollapsed(false);
        }
      }, 100),
    );
  }, []);

  const hideNavbar = useHideNavbar();

  const renderNavigationMenu = () => {
    switch (navigationRenderStyle(navBar)) {
      case SETTINGS_MENU:
        return (
          <SettingsNavigationMenu
            {...props}
            collapsed={isNavCollapsed}
            setCollapsedPreviewSection={setCollapsedPreviewSection}
            collapsedPreviewSection={collapsedPreviewSection}
          />
        );
      case ROOT_MENU:
        return (
          <RootNavigationMenu
            {...props}
            collapsed={isNavCollapsed}
            setNavBar={() => {
              setNavBar(SETTINGS_MENU);
              setCollapsedPreviewSection(null);
            }}
            setCollapsedPreviewSection={setCollapsedPreviewSection}
            collapsedPreviewSection={collapsedPreviewSection}
          />
        );
      default:
        return (
          <RootNavigationMenu
            {...props}
            collapsed={isNavCollapsed}
            setNavBar={() => setNavBar(SETTINGS_MENU)}
            setCollapsedPreviewSection={setCollapsedPreviewSection}
            collapsedPreviewSection={collapsedPreviewSection}
          />
        );
    }
  };

  return (
    <div className="relative h-full">
      {!hideNavbar && (
        <>
          <div className="hidden mint-md:block">
            <button
              onClick={() => {
                setIsNavCollapsed(!isNavCollapsed);
                setCollapsedPreviewSection(null);
                if (navBarView && navBarView.viewId) {
                  void upsertViewDocument({
                    variables: {
                      input: {
                        input: {
                          document: JSON.stringify({
                            collapsed: !isNavCollapsed,
                          }),
                          viewDocumentType: ViewDocumentTypeEnum.NavigationBar,
                          viewId: navBarView.viewId,
                        },
                      },
                    },
                  });
                }
              }}
              className="absolute -right-3 top-14 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-gray-700 !p-0"
              type="button"
            >
              <Icon
                iconName={
                  !isNavCollapsed
                    ? "double_chevron_left"
                    : "double_chevron_right"
                }
                className="text-white"
                color="currentColor"
                size="s"
              />
              <div className="sr-only">
                {isNavCollapsed ? "Collapse" : "Expand"}
              </div>
            </button>
          </div>
          <div className="z-50 grid w-full grid-cols-2 items-center justify-items-end rounded-md border-b border-alpha-black-100 bg-white px-6 py-4 mint-md:hidden">
            <div className="-mr-2.5 h-5 w-5">
              <LogoModernTreasurySymbol />
            </div>
            <Clickable onClick={() => setShowMobileNav(!showMobileNav)}>
              <div
                className={cn(
                  "-m-0.5 flex items-center p-0.5 transition-all duration-75 ease-in-out hover:bg-gray-50 active:bg-gray-100",
                  showMobileNav && "bg-gray-50",
                )}
              >
                <Icon
                  className="text-gray-700"
                  color="currentColor"
                  iconName={showMobileNav ? "clear" : "menu_hamburger"}
                />
              </div>
            </Clickable>
          </div>
          <div
            className={cn(
              "grid h-full grid-rows-[0fr] bg-gray-900 transition-all duration-150 ease-in-out mint-md:block mint-md:max-h-screen mint-md:transition-none",
              showMobileNav && "grid-rows-[1fr]",
            )}
            id="application-sidebar"
          >
            <div className="overflow-hidden mint-md:h-full mint-md:overflow-visible">
              {renderNavigationMenu()}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default NavigationBar;
