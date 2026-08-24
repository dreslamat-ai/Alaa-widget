"""SSO من Frappe Desk إلى ألاء — يُثبت الهوية فقط، لا يمنح صلاحية.

توكن HMAC-SHA256 قصير العمر (دقيقتان) موقَّع بسرٍّ مشترك (site_config
"alaa_sso_secret"، نفس القيمة في .env.local الخاص بألاء). الصلاحية
(support/admin) لا تُحدَّد هنا إطلاقًا — تُقرأ حصرًا من جدول
horizon_staff في ألاء نفسها وقت إنشاء الجلسة، بالضبط كما لو دخل الموظف
بكلمة سره. مستخدم Frappe غير مسجَّل في horizon_staff لا يحصل على أي
جلسة عبر هذا المسار.

اسم الموقع الحالي (site) يُمرَّر كذلك — بلا هذا كان الموظف يفتح ألاء من
site عميل معيّن (زي e.horizonerp.cloud) ثم يُطلَب منه يختار العميل يدويًا
من قائمة، رغم أن السياق معروف بالفعل من مكان الفتح نفسه.
"""
import base64
import hashlib
import hmac
import time

import frappe

TOKEN_TTL_SECONDS = 120


@frappe.whitelist()
def get_login_link():
	email = frappe.session.user
	if not email or email == "Guest":
		frappe.throw("لازم تسجّل دخولك في Frappe الأول")

	secret = frappe.conf.get("alaa_sso_secret")
	if not secret:
		frappe.throw("alaa_sso_secret غير مضبوط في site_config.json")

	# الـsite جوّه التوقيع لا باراميتر URL منفصل — لما كان برّه، حامل توكن
	# صادر من موقعه كان يقدر يبدّل الباراميتر باسم موقع مستأجر آخر وينتحل
	# عميله في ألاء. باراميتر &site= باقي في الرابط للعرض فقط، وألاء لا
	# تعتمد عليه في أي قرار جلسة.
	site = frappe.local.site
	expiry = int(time.time()) + TOKEN_TTL_SECONDS
	payload = f"{email}|{expiry}|{site}"
	signature = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
	token = base64.urlsafe_b64encode(payload.encode()).decode().rstrip("=") + "." + signature

	return {"url": f"/alaa/api/auth/sso?token={token}&site={site}"}
