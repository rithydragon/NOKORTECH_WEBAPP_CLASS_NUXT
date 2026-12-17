import { ref } from "vue";
import axios from "axios";
import { useOnline,useUserData,getDeviceId} from '#imports'

export const useAuth = async (args = {}) => {
  useToast().add({ title:"Start useAuth!"})
  const REFRESH_DEAD = ['INVALID_REFRESH_TOKEN', 'SESSION_ENDED']
  const { remember, isNew, ...credentials } = args
  const isActionLogin = isNotEmpty(credentials.username) || isNotEmpty(credentials.password)

  const { str, config } = helper();
  const userCatch = useUserData();
  const refreshToken = userCatch.value?.refresh_token || useCookie(str.refresh_key)

  const isOnline = useOnline();
  const locale = useCookie(str.langCode).value;
  const deviceId = getDeviceId();
  try {
    if (!isOnline.value) {
      throw {
        response: {
          data: {
            Message: "No internet connection",
            StatusCode: 1001,
          },
        },
      };
    }

    const toPascalCase = (obj = {}) =>
      Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [
          key.replace(/(^\w|[_-]\w)/g, (match) =>
            match.replace(/[_-]/g, '').toUpperCase()
          ),
          value,
        ])
      )

    const sentAt = Date.now()
    const response = await axios({
      url: getUrl(isNew ? "api/rtsauth/register" : "api/rtsauth/oauth"),
      headers: {
        Authorization: `basic ${config.basicKey}`,
        "Content-Type": "application/json",
        rty_device_id: deviceId,
        rty_lang:locale,
      },
      method: "post",
      data: isActionLogin || isNew              // was: isLogin || isNew
        ? { ...toPascalCase(credentials), RememberMe: remember ?? false } // if true mean refresh token is so long time
        : { RefreshToken: refreshToken, RememberMe: userCatch.value?.remember },
    });

    let result = response.data;
    
    result = {
      token_type: result.token_type,
      access_token: result.access_token,
      refresh_token: result.refresh_token,
      expires_in: result.expires_in,
      expires: result.expires,
      refresh_lifetime: result.refresh_lifetime,
    };
    result.remember = remember ?? true            // so refresh can resend it
    result.expires_at = sentAt + result.expires_in * 1000
    result.created_at = new Date(sentAt)

    useUserData(result);
    if (isNew && !result?.access_token) return { data: ref({ registered: true }), error: ref(null) }
    return { data: ref(result), error: ref(null) };
  } catch (e) {
    const data = e?.response?.data;
    if (data) {
      if (!isActionLogin && !isNew && REFRESH_DEAD.includes(data?.Code)){
        useCookie("rty_user_data").value = null;
        navigateTo(localePath("/auths/login"));
      }
      return { error: ref(data), data: ref(null) };
    } else {
      return { error: ref(e), data: ref(null) };
    }
  }
};
