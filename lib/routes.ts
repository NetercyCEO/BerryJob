export function isAccountRoute(path: string): boolean {
  return (
    path === "/dashboard" ||
    path.startsWith("/dashboard/") ||
    path === "/find-jobs" ||
    path.startsWith("/find-jobs/") ||
    path === "/tracker" ||
    path.startsWith("/tracker/") ||
    path === "/profile" ||
    path.startsWith("/profile/")
  );
}

export function isEntryRoute(path: string): boolean {
  return path === "/" || path === "/login";
}
