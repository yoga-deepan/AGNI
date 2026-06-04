// supabase/functions/verify-razorpay-payment/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts"

const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET")!
const SUPABASE_URL        = Deno.env.get("SUPABASE_URL")!
const SUPABASE_SERVICE_KEY= Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!

const CORS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = await req.json()

    // Verify HMAC signature
    const body      = `${razorpay_order_id}|${razorpay_payment_id}`
    const key       = await crypto.subtle.importKey("raw", new TextEncoder().encode(RAZORPAY_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    const sig       = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body))
    const expected  = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2,"0")).join("")

    if (expected !== razorpay_signature) {
      return new Response(JSON.stringify({ success: false, error: "Invalid signature" }), {
        status: 400, headers: { ...CORS, "Content-Type": "application/json" },
      })
    }

    // Update order in Supabase
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    await supabase.from("orders").update({
      status:              "pending",
      payment_status:      "paid",
      razorpay_order_id,
      razorpay_payment_id,
    }).eq("id", order_id)

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...CORS, "Content-Type": "application/json" },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...CORS, "Content-Type": "application/json" },
    })
  }
})
