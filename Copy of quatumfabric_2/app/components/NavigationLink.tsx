import React, { RefObject, useCallback, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "~/common/utilities/cn";
import {
  NewFlag,
  Clickable,
  Icon,
  Stack,
  type IconProps,
} from "../../common/ui-components";
import isNewAppNav from "../utilities/newAppNavigation";
import { useHandleLinkClick } from "../../common/utilities/handleLinkClick";

function testId(text: string) {
  return text.replace(/\s/g, "");
}

/**
 * Determines if the provided path exactly matches the current pathname
 * or is a direct child of it.
 */
function isCurrentPath(currentPathname: string, path: string) {
  // Normalize paths by removing query params and trailing slashes
  const normalizePath = (p: string) => p.split("?")[0].replace(/\/$/, "");
  const currentSegments = normalizePath(currentPathname).split("/");
  const targetSegments = normalizePath(path).split("/");

  if (currentSegments.length < targetSegments.length) {
    return false;
  }

  return targetSegments.every(
    (segment, index) => currentSegments[index] === segment,
  );
}

function linkActive(
  currentPathname: string,
  linkPath: string | undefined,
  subpaths: Array<string> = [],
) {
  if (linkPath === "/") {
    return currentPathname === linkPath;
  }
  const paths = linkPath ? [linkPath, ...subpaths] : subpaths;
  return paths.some((path) => isCurrentPath(currentPathname, path));
}

export function sectionSelected(
  currentPathname: string,
  path: string,
): boolean {
  if (path === "/") {
    return currentPathname === path;
  }
  return isCurrentPath(currentPathname, path);
}

function subsectionActive(
  currentPathname: string,
  subsections: Array<SubsectionType>,
) {
  return (
    subsections &&
    (subsections.some((subsection) =>
      isCurrentPath(currentPathname, subsection.path),
    ) ||
      subsections
        .flatMap((subection) => subection.subpaths)
        .some((subpath) => subpath && isCurrentPath(currentPathname, subpath)))
  );
}

type SubsectionType = {
  path: string;
  onClickOverride?: () => void;
  icon?: string;
  text: string;
  subpaths?: Array<string>;
};

export type LinkType = {
  text: string;
  path: string;
  subpaths?: Array<string>;
  newBadge?: boolean;
  subsections?: Array<SubsectionType>;
  icon?: IconProps["iconName"];
  user_pilot_tour_id?: string;
  rightText?: string;
  onClickOverride?: () => void;
};

export interface NavigationLinkProps {
  link: LinkType;
  alwaysExpanded: boolean;
  collapsed: boolean;
  srOnly?: boolean;
  setCollapsedPreviewSection: (section: string | null) => void;
  collapsedPreviewSection: string | null;
}

type LocationType = {
  hash: string;
  pathname: string;
  search: string;
};

function setLinkPath(linkPath: string | undefined) {
  if (isNewAppNav() && linkPath && !linkPath.includes("newnav")) {
    // this is to account for paths that have parameters and therefore need "newnav" to be added as an additional
    // parameter with &. This feels like it should probably be done is a safer way.
    return linkPath.includes("?")
      ? `${linkPath}&newnav=true`
      : `${linkPath}?newnav=true`;
  }
  return linkPath;
}

function CollapsedPreviewSection({
  subsections,
  onMouseEnter,
  onMouseLeave,
  linkRef,
}: {
  subsections: Array<SubsectionType>;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  linkRef: RefObject<HTMLDivElement>;
}) {
  const location = useLocation();

  const handleLinkClick = useHandleLinkClick();

  return (
    <div
      className="absolute left-full z-10 -ml-2 pl-2 transition-all duration-150 ease-in-out"
      style={{
        left: "calc(100% + 4px)",
        top:
          linkRef && linkRef.current
            ? linkRef.current.getBoundingClientRect().top
            : "",
      }}
      onMouseLeave={(e) => {
        if (
          e.relatedTarget &&
          typeof (e.relatedTarget as HTMLElement).id === "string" &&
          !(e.relatedTarget as HTMLElement).id.includes("navigation-link")
        ) {
          onMouseLeave();
        }
      }}
      onMouseEnter={onMouseEnter}
    >
      <div className="min-w-max rounded-sm bg-gray-900 px-2 py-2 ">
        <div className="flex flex-col flex-nowrap gap-1">
          {subsections.map((section, index) => (
            <Link
              to={section.path}
              onClick={(e) => {
                // Prevents the onClick handler of the parent section from firing
                e.stopPropagation();
                // Prevents flickering when SPA is not enabled.
                // Prevents the page from changing due to the `to` prop
                e.preventDefault();
                handleLinkClick(section.path, e);
              }}
              key={index}
              className={cn(
                "rounded-sm px-2 py-1 hover:bg-mist-700 hover:text-white",
                linkActive(location.pathname, section.path)
                  ? "bg-mist-700 text-white"
                  : "text-gray-200",
              )}
            >
              {section.text}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function NavigationLink({
  link: {
    text,
    path,
    newBadge,
    subsections,
    icon,
    user_pilot_tour_id,
    rightText,
    onClickOverride,
  },
  collapsed,
  alwaysExpanded,
  srOnly,
  setCollapsedPreviewSection,
  collapsedPreviewSection,
}: NavigationLinkProps) {
  const ref = useRef(null);
  const location = useLocation();
  const handleLinkClick = useHandleLinkClick();
  const [previewSection, setPreviewSection] = useState(false);
  const isActive = linkActive(
    location.pathname,
    path,
    subsections?.map((section) => section.path),
  );

  const linkComponentFactory = useCallback(
    () => (
      <a
        className="flex items-center no-underline"
        href={path}
        id={testId(text)}
      >
        <div className="flex h-5 w-5 items-center justify-center">
          {icon && (
            <Icon
              className={cn(isActive ? "text-white" : "text-gray-200")}
              iconName={icon}
              color="currentColor"
              size="s"
            />
          )}
        </div>
        <span
          className={cn(
            "px-2",
            isActive ? "text-white" : "text-gray-200",
            collapsed && srOnly && "sr-only",
          )}
        >
          {text}
        </span>
        {newBadge && !collapsed && <NewFlag className="flex" />}
      </a>
    ),
    [isActive, newBadge, icon, path, text, collapsed, srOnly],
  );

  const handleMouseLeave = (e: React.MouseEvent) => {
    if (
      collapsed &&
      e.relatedTarget &&
      typeof (e.relatedTarget as HTMLElement).className === "string" &&
      (e.relatedTarget as HTMLElement).className.includes(
        "navbar-mouseleave-target",
      )
    ) {
      setCollapsedPreviewSection(null);
    }
  };

  function processLinkPath(
    e: React.MouseEvent | React.KeyboardEvent,
    linkPath: string | undefined,
  ) {
    e.preventDefault();
    const finalPath = setLinkPath(linkPath);
    handleLinkClick(finalPath || "/", e);
  }

  const listGroupItemClasses =
    "flex py-1.5 px-2 items-center cursor-pointer hover:bg-mist-700 rounded";

  if (subsections) {
    return (
      <>
        <Clickable
          onClick={(e) => {
            if (!collapsed) {
              setPreviewSection(!previewSection);
            } else {
              processLinkPath(e, subsections[0].path);
            }
          }}
          id="navigation-link"
        >
          <div
            ref={ref}
            className={cn(
              listGroupItemClasses,
              "w-full",
              !collapsed &&
                alwaysExpanded &&
                "!pointer-events-none !bg-transparent",
              "justify-between",
              collapsed && subsectionActive(location.pathname, subsections)
                ? "bg-mist-700 text-white"
                : "text-gray-200",
            )}
            id={user_pilot_tour_id}
            onMouseEnter={() => {
              if (collapsed) {
                setCollapsedPreviewSection(text);
              }
            }}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center">
              <div className="flex h-5 w-5 items-center justify-center">
                {icon && (
                  <Icon
                    className="text-gray-200"
                    color="currentColor"
                    iconName={icon}
                    size="s"
                  />
                )}
              </div>
              <div
                className={cn(
                  "flex w-32 overflow-hidden overflow-ellipsis whitespace-nowrap px-2 text-gray-200",
                  collapsed && "sr-only",
                )}
                id={testId(text)}
              >
                {text}
                <div className="ml-1.5 mt-0.5 flex h-fit w-fit items-center">
                  {newBadge && <NewFlag className="flex" />}
                </div>
              </div>
            </div>
            {!collapsed && !alwaysExpanded && (
              <div className="flex h-5 w-5 items-center justify-center">
                <div
                  className={cn(
                    "flex transition-transform duration-200 ease-in-out",
                    subsectionActive(location.pathname, subsections) ||
                      previewSection
                      ? "rotate-180"
                      : "rotate-0",
                  )}
                >
                  <Icon
                    className="text-gray-200"
                    color="currentColor"
                    iconName="chevron_down"
                    size="s"
                  />
                </div>
              </div>
            )}
            {collapsed && collapsedPreviewSection === text && (
              <CollapsedPreviewSection
                onMouseEnter={() => setCollapsedPreviewSection(text)}
                onMouseLeave={() => setCollapsedPreviewSection(null)}
                subsections={subsections}
                linkRef={ref}
              />
            )}
          </div>
        </Clickable>
        {(alwaysExpanded ||
          previewSection ||
          subsectionActive(location.pathname, subsections)) &&
          !collapsed && (
            <Stack className="gap-1">
              {subsections.map((section) => (
                <NavLink
                  key={section.text}
                  onClick={(e) => {
                    setCollapsedPreviewSection(null);
                    if (section.onClickOverride) {
                      section.onClickOverride();
                    } else {
                      processLinkPath(e, section.path);
                    }
                  }}
                  to={section.path}
                  className={cn(
                    "rounded py-1.5 pl-9 no-underline hover:bg-mist-700 hover:text-gray-100",
                    linkActive(
                      location.pathname,
                      section.path,
                      section.subpaths || [],
                    )
                      ? "bg-mist-700 text-white"
                      : "text-gray-200",
                  )}
                  id={testId(section.text)}
                >
                  {section.text}
                </NavLink>
              ))}
            </Stack>
          )}
      </>
    );
  }

  function doClickOverride(e: React.MouseEvent | React.KeyboardEvent) {
    e.preventDefault();
    if (!onClickOverride) return;
    onClickOverride();
  }

  return (
    <Clickable
      onClick={(e) =>
        onClickOverride ? doClickOverride(e) : processLinkPath(e, path)
      }
      id="navigation-link"
    >
      <div
        className={cn(
          "flex items-center no-underline",
          listGroupItemClasses,
          "w-full",
          {
            "rounded bg-mist-700 text-gray-25": isActive,
          },
        )}
        id={user_pilot_tour_id}
        onMouseEnter={() => {
          if (collapsed) {
            setCollapsedPreviewSection(text);
          }
        }}
        onMouseLeave={handleMouseLeave}
      >
        <Link
          to={(linkLocation: LocationType) => ({
            ...linkLocation,
            pathname: path,
          })}
          component={linkComponentFactory}
        />
        {collapsed && rightText && (
          <div className="ml-auto flex w-fit items-center text-gray-200">
            {rightText}
          </div>
        )}
        {collapsed && collapsedPreviewSection === text && (
          <CollapsedPreviewSection
            onMouseEnter={() => setCollapsedPreviewSection(text)}
            onMouseLeave={() => setCollapsedPreviewSection(null)}
            subsections={[
              {
                path,
                text,
              },
            ]}
            linkRef={ref}
          />
        )}
      </div>
    </Clickable>
  );
}

export default NavigationLink;
