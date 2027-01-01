import { defineNuxtRouteMiddleware, navigateTo, useUserData } from "#imports";

export default defineNuxtRouteMiddleware((to) => {
  const userData = useUserData().value;
  if (!userData) return;
  const raw = Array.isArray(to.query.next) ? to.query.next[0] : to.query.next;
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\") || raw.includes("\\")) {
    return;
  }
  const path = raw.split(/[?#]/)[0].replace(/^\/(?:en|km|zh)(?=\/|$)/, "") || "/";
  const blocked = ["/login", "/register"];
  if (blocked.some((p) => path === p || path.startsWith(`${p}/`))) return;

  return navigateTo(raw, { replace: true });
});
