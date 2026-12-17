// app/composables/userData.js
import { ref } from "vue";
const SECRET = "rtuserdata"; // shipped in the bundle: obfuscation, not protection
const KEY = "rty_user_data";
const ACCESS_KEY = "rty_access_token";

const isHttps = () => (import.meta.client ? window.location.protocol === "https:" : !import.meta.dev);
const base = () => ({ path: "/", sameSite: "lax", secure: isHttps() });

export const useUserData = (val) => {
  console.log("user data val ===== ", val)
  try {
    if (isNotEmpty(val) && typeof val === "object") {
      const persistent = val.remember !== false;
      const lifetime = persistent ? val.refresh_lifetime : undefined;

      useCookie(KEY, { ...base(), maxAge: lifetime }).value =
        encryptAES(JSON.stringify(val), SECRET);

      // Disappears when the access token does; consumers see "absent" => refresh.
      useCookie(ACCESS_KEY, { ...base(), maxAge: val.expires_in }).value =
        val.access_token;

      useCookie("rty_refresh_token", { ...base(), maxAge: lifetime }).value =
        val.refresh_token;

      return ref(val);
    }

    const data = useCookie(KEY).value;
    if (!isNotEmpty(data)) return ref(null);
    return ref(JSON.parse(decryptAES(data, SECRET)));
  } catch (e) {
    return ref(null);
  }
};

export const clearUserData = () => {
  for (const name of [KEY, ACCESS_KEY, "rty_refresh_token", "rty_auth_token"]) {
    useCookie(name, { ...base(), maxAge: 0 }).value = null;
  }
};