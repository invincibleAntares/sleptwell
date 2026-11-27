import { claimPostPaymentOnce, type OrderRecord } from "@/lib/server/db";
import { sendOrderConfirmationEmail } from "@/lib/server/email";

export async function runPostPaymentOnce(order: OrderRecord): Promise<boolean> {
  const claimed = await claimPostPaymentOnce(order.orderId);
  if (!claimed) return false;
  await sendOrderConfirmationEmail(order);
  return true;
}

