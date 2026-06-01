import { MercadoPagoConfig, PreApproval } from "mercadopago";

// Instantiate lazily so the SDK is never evaluated at build/collect time
// (it validates the access token on construction).
let _preApproval = null;

export function isMpConfigured() {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

export function getPreApproval() {
  if (!_preApproval) {
    const config = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
      options: { timeout: 8000 },
    });
    _preApproval = new PreApproval(config);
  }
  return _preApproval;
}
