import { useEffect, useState } from "react";

import { Link, useLocation } from "react-router-dom";

import { getInitials, getSessionUser } from "@/lib/auth-session";

import NotificationBell from "@/components/NotificationBell";



const TITLES: Record<string, string> = {

  "/dashboard": "Dashboard",

  "/dashboard/extinguishers": "Fire Extinguishers",

  "/dashboard/inspections": "Inspections",

  "/dashboard/maintenance": "Maintenance",

  "/dashboard/reports": "Reports & Analytics",

  "/dashboard/activity": "Activity Log",

  "/dashboard/team": "User Management",

  "/dashboard/settings": "System Settings",

  "/dashboard/profile": "Profile",

};



const SUBTITLES: Record<string, string> = {

  "/dashboard": "Overview of your fire safety workspace",

  "/dashboard/extinguishers": "Inventory and unit management",

  "/dashboard/inspections": "Schedule and track inspections",

  "/dashboard/maintenance": "Maintenance history and logging",

  "/dashboard/reports": "Compliance and export tools",

};



export default function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {

  const { pathname } = useLocation();

  const title = TITLES[pathname] ?? "Dashboard";

  const subtitle = SUBTITLES[pathname];

  const [initials, setInitials] = useState("U");



  useEffect(() => {

    const user = getSessionUser();

    if (user?.name) setInitials(getInitials(user.name));

  }, [pathname]);



  return (

    <header className="flex items-center justify-between border-b border-border/60 glass-panel px-4 py-3 sm:px-6 lg:px-8 shrink-0 gap-3 sticky top-0 z-30">

      <div className="flex items-center gap-3 min-w-0">

        <button

          type="button"

          onClick={onMenuClick}

          className="lg:hidden icon-btn border border-border/60"

          aria-label="Open menu"

        >

          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>

            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />

          </svg>

        </button>

        <div className="min-w-0">

          <h1 className="text-base font-semibold text-foreground truncate">{title}</h1>

          {subtitle && <p className="text-xs text-muted-foreground truncate hidden sm:block">{subtitle}</p>}

        </div>

      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">

        <NotificationBell />

        <Link

          to="/dashboard/profile"

          className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white text-sm font-semibold shadow-sm ring-2 ring-white hover:scale-110 hover:shadow-glow-sm transition-all duration-200"

        >

          {initials}

        </Link>

      </div>

    </header>

  );

}


