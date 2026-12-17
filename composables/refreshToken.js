import { useUserData,useToast} from "#imports";
import { useAuth } from './auth';

export const useRefreshToken = performRefreshToken;
let isRefreshing = false;

async function performRefreshToken(force) {
  // wait for other refresh
  if (isRefreshing) {
    await new Promise((r) => setTimeout(r, 1000));
    return useRefreshToken();
  }

  // Check expired
  try {
    const userData = useUserData();
    // not data
    if (!userData.value) return;
    if (!force) {
      let dif;
      try {
        dif = rdate().diff(userData.value?.created_at).seconds;
      } catch {
        dif = Infinity;   // missing/corrupt created_at => age unknown => treat as expired
      }
      // dif = rdate().diff(userData.value?.created_at).seconds;
      const expires_in = userData.value?.expires_in
      const difSeconds = Math.round(dif + 300);
      const margin = Math.min(300, expires_in * 0.1)   // 6 s at 60 s lifetime    // never exceeds the token lifetime
      const isExpired = dif + margin >= expires_in      // refresh at ~54 s

      // const isExpired = !Number.isFinite(dif) || dif + margin >= expires_in
      // const isExpired = difSeconds >= userData.value?.expires_in;
      if (!isExpired) return; // Need to check with expires_in & expires_in flow between backend and frontend especially at backend
    }

    isRefreshing = true;
    await useAuth();
  } finally {
    isRefreshing = false;
  }
}