import { NextResponse } from "next/server";
import type { PlanTier } from "@/lib/entitlements";

/**
 * Commercial Checkout Endpoint (Ready-to-Wire Payment Gateway Architecture)
 *
 * Future Payment Integration Points:
 * 1. Stripe Checkout (Global Cards / Apple Pay / Google Pay): set STRIPE_SECRET_KEY
 * 2. ECPay / NewebPay (Taiwan Credit Card / ATM / LINE Pay): set ECPAY_MERCHANT_ID
 * 3. Binance Pay (Crypto USDT/USDC instant unlock): set BINANCE_PAY_API_KEY
 *
 * When NEXT_PUBLIC_PAYWALL_MODE !== "enforced", returns a sandbox unlock token so the
 * owner can test the full Free -> Pro -> Master commercial upgrade flow immediately.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      tier?: PlanTier;
      billingCycle?: "monthly" | "yearly";
      provider?: "stripe" | "ecpay" | "binance_pay";
    };

    const tier: PlanTier = body.tier === "master" ? "master" : "pro";
    const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
    const provider = body.provider || "stripe";

    const hasLiveGateway =
      Boolean(process.env.STRIPE_SECRET_KEY) ||
      Boolean(process.env.ECPAY_MERCHANT_ID) ||
      Boolean(process.env.BINANCE_PAY_API_KEY);

    if (process.env.NEXT_PUBLIC_PAYWALL_MODE === "enforced" && !hasLiveGateway) {
      return NextResponse.json(
        {
          error:
            "尚未在環境變數中設定金流密鑰（STRIPE_SECRET_KEY / ECPAY_MERCHANT_ID / BINANCE_PAY_API_KEY）。",
        },
        { status: 503 }
      );
    }

    // Demo / Sandbox instant activation response (replace with real gateway checkoutUrl when live)
    return NextResponse.json({
      mode: hasLiveGateway ? "live_gateway_ready" : "commercial_sandbox",
      activatedTier: tier,
      billingCycle,
      provider,
      checkoutUrl: null,
      message: `已透過商業演示模式啟用「${tier === "master" ? "尊榮顧問版 Master" : "專業推演版 Pro"}」，正式上線時可直接串接 ${provider} 跳轉結帳頁。`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "結帳初始化失敗" },
      { status: 400 }
    );
  }
}
