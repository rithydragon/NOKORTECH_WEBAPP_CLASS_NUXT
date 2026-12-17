import { defineNuxtPlugin } from "#app";
import isEmpty from "../utils/isNotEmpty";
import isNotEmpty from "../utils/isEmpty";
import tBy from "../utils/tBy";
import globalHelper from "../utils/globalhelper";
import helper from "../utils/helper";
import { useHttp1 } from "../utils/useHttp";
import { rtydate } from "../utils/rtydate";
import { formatPhoneNumber } from "../utils/phoneNumberFornat";
import { convertToKhmerDate } from "../utils/dataConvert";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.provide("isEmpty", isEmpty);
  nuxtApp.provide("isNotEmpty", isNotEmpty);
  nuxtApp.provide("tBy", tBy);
  nuxtApp.provide("useHttp", useHttp1);
  nuxtApp.provide("rtyPhoneNumberFormat", formatPhoneNumber);
  nuxtApp.provide("rtydate", rtydate);
  nuxtApp.provide("helper", helper);
  nuxtApp.provide("globalHelper", globalHelper);
  globalThis.convertToKhmerDate = convertToKhmerDate;
  nuxtApp.vueApp.config.globalProperties.rtydate = rtydate;
});



