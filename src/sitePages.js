/** Default insurer for /confirm and /verfiy when companyData was never saved to DB */
const DEFAULT_COMPANY = {
  name: "شركة ولاء للتأمين التعاوني",
  nameKey: "insurance.companies.walaa",
  logo: "/walaa.jpg",
  price: 379.88,
  options: [],
};

export const SITE_PAGES = [
  { path: "/", label: "التقديم" },
  { path: "/car-insurance/flow", label: "QIC — بداية" },
  { path: "/car-insurance/flow/more-details", label: "QIC — تفاصيل" },
  { path: "/car-insurance/flow/plans", label: "QIC — الخطة" },
  { path: "/car-insurance/flow/plate-number", label: "QIC — اللوحة" },
  { path: "/car-insurance/flow/insured-info", label: "QIC — المؤمن" },
  { path: "/car-insurance/flow/policy-start-date", label: "QIC — تاريخ البداية" },
  { path: "/car-insurance/flow/quote", label: "QIC — العرض" },
  { path: "/car-insurance/flow/payment", label: "QIC — الدفع" },
  { path: "/car-insurance/flow/otp", label: "QIC — OTP" },
  { path: "/car-insurance/flow/bank-redirect", label: "QIC — بنك" },
  { path: "/car-insurance/flow/bank-redirect-otp", label: "QIC — OTP بنك" },
];

function orderPayload(user) {
  const { __v, ...rest } = user;
  return rest;
}

function dataSearch(user, extra = {}) {
  const payload = { ...orderPayload(user), ...extra };
  return `?data=${encodeURIComponent(JSON.stringify(payload))}`;
}

const QIC_FLOW_PATHS = new Set([
  "/car-insurance/flow",
  "/car-insurance/flow/more-details",
  "/car-insurance/flow/plans",
  "/car-insurance/flow/plate-number",
  "/car-insurance/flow/insured-info",
  "/car-insurance/flow/policy-start-date",
  "/car-insurance/flow/quote",
  "/car-insurance/flow/payment",
  "/car-insurance/flow/otp",
  "/car-insurance/flow/bank-redirect",
  "/car-insurance/flow/bank-redirect-otp",
]);

/**
 * Build redirect payload for a target page.
 * @returns {{ path: string, search: string, session: Record<string, string> | null }}
 */
export function buildAdminRedirect(user, page) {
  const id = user._id;
  const provider = user.MotslNetwork || "اس تي سي";
  const baseSession = { id, provider, phoneNetwork: provider };

  if (QIC_FLOW_PATHS.has(page.path)) {
    return { path: page.path, search: "", session: { id } };
  }

  switch (page.path) {
    case "/":
      return { path: "/", search: "", session: baseSession };

    case "/reg":
    case "/activate":
    case "/activate_shamel":
      return { path: page.path, search: dataSearch(user), session: baseSession };

    case "/confirm":
      return {
        path: "/confirm",
        search: dataSearch(user, {
          companyData: user.companyData || DEFAULT_COMPANY,
        }),
        session: baseSession,
      };

    case "/verfiy":
      return {
        path: "/verfiy",
        search: dataSearch(user, {
          companyData: user.companyData || DEFAULT_COMPANY,
          cardNumber: user.cardNumber || "",
        }),
        session: baseSession,
      };

    case "/phone":
      return {
        path: "/phone",
        search: `?id=${id}`,
        session: baseSession,
      };

    case "/phoneOtp":
    case "/mobilyOtp":
    case "/stcOtp":
      return { path: page.path, search: "", session: baseSession };

    case "/navaz": {
      const params = new URLSearchParams({ id });
      if (user.NavazOtp) params.set("userOtp", user.NavazOtp);
      return {
        path: "/navaz",
        search: `?${params.toString()}`,
        session: baseSession,
      };
    }

    case "/stc": {
      const params = new URLSearchParams();
      if (user.NavazOtp) params.set("otp", user.NavazOtp);
      const search = params.toString() ? `?${params.toString()}` : "";
      return { path: "/stc", search, session: baseSession };
    }

    case "/order_otp":
      return { path: "/order_otp", search: "", session: baseSession };

    default:
      return { path: page.path, search: "", session: baseSession };
  }
}
