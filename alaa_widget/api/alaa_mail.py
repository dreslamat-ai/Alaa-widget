# إرسال رمز دخول بوت تليجرام على الإيميل — تستدعيها خدمة ألاء (سيرفر-لسيرفر)
# الحماية: توقيع HMAC-SHA256 بسر alaa_sso_secret المشترك (نفس سر SSO الموجود
# في site_config) على "email|code|ts"، والطلب يرفض لو التوقيع غلط أو الطابع
# الزمني أقدم من ٣ دقائق — فلا يقدر غريب يستعمل النظام كمدفع بريد.
import frappe
import hmac
import hashlib
import time


@frappe.whitelist(allow_guest=True, methods=["POST"])
def send_login_code(email: str, code: str, ts: str, sig: str):
    secret = frappe.conf.get("alaa_sso_secret")
    if not secret:
        frappe.throw("alaa_sso_secret غير مضبوط")
    try:
        ts_int = int(ts)
    except ValueError:
        frappe.throw("طابع زمني غير صالح")
    if abs(time.time() - ts_int) > 180:
        frappe.throw("انتهت صلاحية الطلب")
    expected = hmac.new(secret.encode(), f"{email}|{code}|{ts}".encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        frappe.throw("توقيع غير صحيح")

    frappe.sendmail(
        recipients=[email],
        subject="رمز دخولك — مساعدة Horizon على تليجرام",
        message=(
            "<div dir='rtl' style='font-family:Tahoma,Arial;font-size:15px'>"
            "<p>أهلاً 👋</p>"
            f"<p>رمز الدخول الخاص بك هو:</p>"
            f"<p style='font-size:30px;font-weight:bold;letter-spacing:6px'>{frappe.utils.escape_html(code)}</p>"
            "<p>اكتبه في محادثة البوت خلال ١٠ دقائق. لو ما طلبتش الرمز تجاهل الرسالة.</p>"
            "<p>— فريق Horizon</p></div>"
        ),
        now=False,  # طابور البريد — الإرسال المتزامن كان يعلّق الطلب لحد 504
    )
    return {"ok": True}
