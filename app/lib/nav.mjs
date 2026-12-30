// Which header tab matches the current address
export function isActiveTab(pathname, href) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  // "Post a Pet" sits under /adopt, so it must not also light up "Adopt"
  if (href === "/adopt" && pathname === "/adopt/new") return false;
  return pathname === href || pathname.startsWith(href + "/");
}
