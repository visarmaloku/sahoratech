/**
 * SahoraTech — pricing configuration
 * ------------------------------------------------------------------
 * Prices are intentionally left blank. Any blank value renders as
 * "Custom quote" on the website, so nothing is invented.
 *
 * To publish a price, fill in the string, for example:
 *   "bundle-starter": "€490 / month",
 *
 * Keys map to [data-price="…"] elements in the HTML.
 */
export const pricing = {
  currency: "EUR",
  note: "Every engagement is scoped individually. Prices are confirmed in your proposal after a short discovery call.",

  prices: {
    /* Social Media + Website bundles */
    "bundle-starter": "",
    "bundle-business": "",
    "bundle-premium": "",

    /* Social media management */
    "social-starter": "",
    "social-business": "",
    "social-enterprise": "",

    /* Website development */
    "web-one-page": "",
    "web-multi-page": "",
    "web-advanced": "",

    /* Custom systems & software */
    "system-discovery": "",
    "system-crm": "",
    "system-booking": "",

    /* All-in-one */
    "all-in-one": "",

    /* Academy */
    "academy-course": "",
    "academy-track": "",

    /* Enterprise IT */
    "enterprise-essential": "",
    "enterprise-managed": "",
    "enterprise-enterprise": "",
  },
};
