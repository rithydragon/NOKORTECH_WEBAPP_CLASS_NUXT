import json from "../assets/json/menu_data.json";
import helper from '../utils/helper.js'
const { str,api } = helper();
export default async () => {
  let allMenu = []
  try {
    allMenu = [...(json ?? [])];

    const {data, error } = await useHttp(api.permissions, { method: "post" });
    if (error.value) throw error.value;
  } catch {}
  
  return allMenu;
};

function matchesRole(rbac, item) {
  const required = normalizeGate(item?.role);

  if (!required.length) return true;
  if (rbac.isSuperuser?.value) return true;

  return required.some((code) => rbac.hasRole(code));
}

function matchesPermission(rbac, item) {
  const required = normalizeGate(item?.permission);

  if (!required.length) return true;

  return rbac.canAny(required);
}

function normalizeGate(value) {
  if (!value) return [];
  return Array.isArray(value) ? value.filter(Boolean) : [value];
}
