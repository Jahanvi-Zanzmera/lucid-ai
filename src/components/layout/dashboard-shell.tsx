"use client";

import React from "react";

export type DashboardShellProps = {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  topBar?: React.ReactNode;
  // Style overrides
  wrapperClassName?: string; // outer wrapper
  mainClassName?: string; // main tag
  contentRowClassName?: string; // row that holds sidebar + content
  contentBgClassName?: string; // background of main content
  stickySidebar?: boolean; // whether sidebar is sticky
  sidebarTopOffset?: string; // e.g. "top-28"
};

export default function DashboardShell({
  children,
  sidebar,
  topBar,
  wrapperClassName = "min-h-screen bg-night-sky ",
  mainClassName = "",
  contentRowClassName = "flex",
  contentBgClassName = "bg-paper",
  stickySidebar = true,
  sidebarTopOffset = "",
}: DashboardShellProps) {
  return (
    <div className={wrapperClassName}>
      <main className={mainClassName}>
        <div className={contentRowClassName}>
          {sidebar ? (
            <div className={`${stickySidebar ? `sticky ${sidebarTopOffset} self-start` : ""} overflow-hidden transition-all duration-500 ease-in-out`}>
              {sidebar}
            </div>
          ) : null}

          <div className={`flex-1 ${contentBgClassName} min-h-screen`}>
            {topBar ? (
              <div className="">
                <div className="flex justify-end">
                  <div className="flex-1 min-w-0">{topBar}</div>
                </div>
              </div>
            ) : null}

            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
