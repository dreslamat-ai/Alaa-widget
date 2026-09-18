"""يستدعيه provisioner منصة Horizon-Saas عبر bench execute أثناء تجهيز الموقع.

يكتب مفتاح API لحساب Administrator في ملف (لا يطبعه) — لأن bench execute
يطبع قيمة العودة في stdout المسجَّل في لوج التجهيز، وسر يمرّ في لوج سر
مُفشى. الملف يقرؤه الـprovisioner ويرسله لواجهة ألاء الداخلية ثم يمسحه.

🔴 عطل حقيقي اتكشف (سترة، ١٨ سبتمبر): frappe.core...user.generate_keys
محمية بـfrappe.only_for("System Manager")، والفحص ده بيفشل في سياق
bench execute (بلا جلسة HTTP حقيقية محمَّلة بأدوار المستخدم) — فالتفعيل
التلقائي لألاء كان بيفشل صامتًا لكل موقع جديد من البداية. الحل: نفس
منطق generate_keys الداخلي بالضبط (frappe.generate_hash + doc.save)
بدل المرور على الدالة المحمية.
"""
import json
import os

import frappe


def write_admin_api_keys(path):
	user_doc = frappe.get_doc("User", "Administrator")
	api_secret = frappe.generate_hash(length=15)
	if not user_doc.api_key:
		user_doc.api_key = frappe.generate_hash(length=15)
	user_doc.api_secret = api_secret
	user_doc.save(ignore_permissions=True)
	frappe.db.commit()

	fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
	with os.fdopen(fd, "w") as f:
		json.dump({"key": user_doc.api_key, "secret": api_secret}, f)
	return "written"
