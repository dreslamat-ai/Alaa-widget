"""يستدعيه provisioner منصة Horizon-Saas عبر bench execute أثناء تجهيز الموقع.

يكتب مفتاح API لحساب Administrator في ملف (لا يطبعه) — لأن bench execute
يطبع قيمة العودة في stdout المسجَّل في لوج التجهيز، وسر يمرّ في لوج سر
مُفشى. الملف يقرؤه الـprovisioner ويرسله لواجهة ألاء الداخلية ثم يمسحه.

🔴 تصحيح (سترة، ١٨ سبتمبر): كوميت سابق ادّعى أن السبب هو
frappe.only_for("System Manager") فاشل في سياق bench execute — هذا
الادّعاء غير صحيح، ثبت بالتجربة (user_doc.save() ينجح تمامًا في هذا
السياق). السبب الحقيقي: مسار الملف الوسيط كان تحت /tmp/، وأي أمر
SSH بعيد يحتوي النص "/tmp/" في حجّته ينقطع صامتًا (exit 255، صفر
مخرجات) — مقاس بعزل متدرّج: نفس المنطق بالضبط نجح فورًا بمجرد تغيير
المسار لمكان آخر. الحل: مسار الملف الوسيط تحت مجلد site الخاص
(private/files) بدل /tmp.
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
