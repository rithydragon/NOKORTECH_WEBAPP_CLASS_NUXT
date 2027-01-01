import {
  defineNuxtRouteMiddleware,
  navigateTo,
  useUserData,
} from "#imports";
import { differenceInMinutes } from 'date-fns'

export default defineNuxtRouteMiddleware(async (to) => {
  await new Promise((r) => setTimeout(r, 100));
  const userData = useUserData().value;
  if (!userData) {
    return navigateTo(localePath(`/login?next=${to.fullPath}`));
  }
  // Check refresh expired
  // const dif = ocdate().diff(userData.created_at).minutes;
  const dif = diff(userData.created_at).minutes;
  console.log("dif ========== ",dif)
  const refreshExpired = dif >= _refreshLiftTime(userData.refresh_lifetime);
  console.log("refreshExpirec --------------- ", refreshExpired)

  if (refreshExpired) {
    return navigateTo(localePath(`/login?next=${to.fullPath}`));
  }
});

function _refreshLiftTime(val) {
  try {
    return parseInt(val, 10);
  } catch (e) {
    return 0;
  }
}

function diff(d){
  const target = new Date(d);
  const currentDate = new Date()
  return { minutes: differenceInMinutes(currentDate, target)}
}