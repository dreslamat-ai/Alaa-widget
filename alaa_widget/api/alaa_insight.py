"""نداء سيرفر-لسيرفر لتحليل ألاء اليومي — كارت الداشبورد البنتو.

بلاغ المالك (٢٩ أغسطس): كارت "الاء" في بروتوتايب الداشبورد كان نصًا
جاهزًا مكتوبًا مسبقًا (هامش مشروع النخيل، مؤسسة الأفق...) — بيانات
وهمية بالكامل. المطلوب: تحليل حي حقيقي، لا مجرد أرقام.

الحل هنا نداء مباشر (localhost:4001، بلا مرور بـnginx) على endpoint
جديد في مستودع ألاء نفسه (horizon_alaa، /api/internal/insight — تحت
/internal/ عمدًا عشان يتجاوز حارس الجلسة العام في proxy.ts) — موقَّع
بنفس سرّ alaa_sso_secret المستخدم أصلاً في alaa_sso.py، لكن بحمولة
site|expiry فقط (بلا email، لأن مفيش موظف بيسجّل دخول هنا — نداء خلفي
صامت). لاحظ /alaa في المسار: Next.js مثبَّت بـbasePath="/alaa".

عمدًا **بلا** استخدام /api/chat (يخصم نقاط العميل الحقيقية ويحتاج جلسة
مستخدم) — القيمة الاستباقية دي مجانية للعميل، زي الملخص اليومي على
تليجرام تمامًا (وفعليًا endpoint ألاء بيستخدم نفس منطق حساب الأرقام).

الكاش هنا (٥ دقايق) طبقة إضافية فوق كاش ألاء نفسه (نصف يوم) — لتقليل
نداءات الشبكة من نفس الصفحة لو المستخدم قفل وفتح تاني بسرعة، مش بديل
عن كاش ألاء الأساسي.
"""
import base64
import hashlib
import hmac
import time

import frappe
import requests

TOKEN_TTL_SECONDS = 30
INSIGHT_CACHE_TTL = 300  # ٥ دقايق — كاش خفيف جانب فرابي فوق كاش ألاء (نصف يوم)
ALAA_LOCAL_URL = "http://127.0.0.1:4001/alaa/api/internal/insight"
REQUEST_TIMEOUT = 20


@frappe.whitelist()
def get_daily_insight():
	secret = frappe.conf.get("alaa_sso_secret")
	if not secret:
		return {"error": "الاتصال بألاء غير مضبوط على هذا الموقع"}

	site = frappe.local.site
	cache_key = f"alaa_insight:{site}"
	cached = frappe.cache().get_value(cache_key)
	if cached:
		return cached

	expiry = int(time.time()) + TOKEN_TTL_SECONDS
	payload = f"{site}|{expiry}"
	signature = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
	token = base64.urlsafe_b64encode(payload.encode()).decode().rstrip("=") + "." + signature

	try:
		resp = requests.post(ALAA_LOCAL_URL, json={"token": token}, timeout=REQUEST_TIMEOUT)
	except requests.RequestException as e:
		frappe.log_error(title="alaa_insight نداء فشل", message=str(e))
		return {"error": "تعذّر الوصول لألاء الآن"}

	if not resp.ok:
		frappe.log_error(title="alaa_insight رد غير ناجح", message=f"{resp.status_code}: {resp.text[:300]}")
		return {"error": "تعذّر بناء التحليل الآن"}

	data = resp.json()
	frappe.cache().set_value(cache_key, data, expires_in_sec=INSIGHT_CACHE_TTL)
	return data
