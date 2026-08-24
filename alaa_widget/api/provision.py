"""يستدعيه provisioner منصة Horizon-Saas عبر bench execute أثناء تجهيز الموقع.

يكتب مفتاح API لحساب Administrator في ملف (لا يطبعه) — لأن bench execute
يطبع قيمة العودة في stdout المسجَّل في لوج التجهيز، وسر يمرّ في لوج سر
مُفشى. الملف يقرؤه الـprovisioner ويرسله لواجهة ألاء الداخلية ثم يمسحه.
"""
import json
import os

import frappe
from frappe.core.doctype.user.user import generate_keys


def write_admin_api_keys(path):
	secret = generate_keys("Administrator")["api_secret"]
	frappe.db.commit()
	key = frappe.db.get_value("User", "Administrator", "api_key")
	fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
	with os.fdopen(fd, "w") as f:
		json.dump({"key": key, "secret": secret}, f)
	return "written"
