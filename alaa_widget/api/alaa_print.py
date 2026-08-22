"""مفتاح مشاركة مستند — يُستخدم من ألاء لبناء رابط تحميل PDF عام.

بدل بروكسي تحميل من الصفر في ألاء، نستخدم آلية Frappe الرسمية الموجودة
أصلاً (Document Share Key + download_pdf?...&key=) — نفس ما يستخدمه
frappe_whatsapp المثبَّت على هذا الخادم لإرسال روابط PDF عبر واتساب.
الرابط الناتج مباشر لـERPNext نفسه بلا أي جلسة أو مفتاح API، بالضبط
كزر "تحميل PDF" العام على أي مستند.

نُرجع المفتاح فقط لا الرابط الكامل — frappe.utils.get_url() غير موثوق
خارج سياق طلب HTTP حقيقي (رجع http:// في اختبار bench execute رغم أن
الموقع https فعلياً)، وألاء أصلاً يملك عنوان الموقع الصحيح من قاعدة
بياناته (alaa_customers.erpUrl).
"""
import frappe
from frappe import _


@frappe.whitelist()
def get_document_share_key(doctype: str, name: str):
	doc = frappe.get_doc(doctype, name)
	if not (frappe.has_permission(doc.doctype, "read", doc) or frappe.has_permission(doc.doctype, "print", doc)):
		frappe.throw(_("لا صلاحية لقراءة هذا المستند"), frappe.PermissionError)

	return {"key": doc.get_document_share_key()}


