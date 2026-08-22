// زر عائم + لوحة منزلقة تفتح "ألاء" (مساعد ERPNext الذكي لموظفي Horizon)
// داخل نفس الصفحة — بنفس روح شهد (shahd_widget.blade.php في
// almoaser-site: زر عائم + لوحة منزلقة inline، لا تبويب منفصل). الفرق
// الجوهري عن شهد: محادثة ألاء تطبيق Next.js منفصل بمنفذ ونظام مصادقة
// مختلفَين تمامًا (horizon_staff لا Frappe users)، فالمحتوى الفعلي
// (لوحة المحادثة، الرسائل) يعيش جوّا iframe يحمّل /alaa/ نفسها بعد
// SSO — لا يُعاد بناء واجهة المحادثة هنا من الصفر.
//
// 🔴 تطبيق مستقل (٢٢ أغسطس): نُقل من horizon_desk_theme إلى تطبيق
// alaa_widget منفصل — يُثبَّت على أي موقع Frappe بلا أي علاقة بالثيم.
// كل اعتماد على الثيم قُطع: اللون ثابت (#1D2D44 لا var(--h-navy-600))،
// مسار الأصول /assets/alaa_widget/، ومسار SSO alaa_widget.api.alaa_sso.
// يعتمد فقط على globals فرابي القياسية (frappe.call/frappe.router)
// المتاحة على أي desk، لا على أي أصل من الثيم.
//
// عُطل حي (٢٠ أغسطس) قبل هذا التصميم: النسخة الأولى فتحت تبويبًا
// منفصلاً بـwindow.open(url, "_blank", "noopener") — و"noopener" جعلت
// القيمة المُرجَعة null دائمًا في المتصفحات الحديثة (قِيس بمتصفح حقيقي/
// Playwright)، فالتبويب فضل about:blank للأبد رغم أن frappe.call كانت
// تنجح فعلاً وترجع الرابط الصحيح. لوحة inline هنا تتفادى المشكلة
// جذريًا: لا نافذة منفصلة، فلا حاجة لمرجع window.open أصلاً.
(function () {
	function injectStyles() {
		if (document.getElementById("h-alaa-fab-style")) return;
		var style = document.createElement("style");
		style.id = "h-alaa-fab-style";
		style.textContent =
			".h-alaa-fab{position:fixed;bottom:20px;inset-inline-end:20px;width:52px;height:52px;" +
			"border-radius:50%;border:2px solid #1D2D44;padding:0;overflow:hidden;" +
			"cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25);z-index:2147483000;background:#fff;" +
			"transition:transform .15s ease}" +
			".h-alaa-fab:hover{transform:scale(1.06)}" +
			".h-alaa-fab img{width:100%;height:100%;object-fit:cover;display:block}" +
			// عُطل حي: النقطة كعنصر ابن جوّا .h-alaa-fab (overflow:hidden)
			// كانت بتتقصّ لأنها في زاوية المربع المحيط بالدائرة — خارج محيط
			// الدائرة فعليًا. عنصر position:fixed منفصل تمامًا (شقيق للزر لا
			// ابن له) بنفس الركن + إزاحة صغيرة يتفادى المشكلة جذريًا.
			// أخضر افتراضي (متاحة)، أحمر لو الرصيد نفد أو الاشتراك موقوف —
			// نفس فكرة .shahd-dot في شهد، بس ديناميكية لا ثابتة.
			".h-alaa-status-dot{position:fixed;bottom:64px;inset-inline-end:22px;width:13px;height:13px;" +
			"border-radius:50%;background:#2ecc71;border:2px solid #fff;transition:background .2s;" +
			"box-shadow:0 1px 3px rgba(0,0,0,.3);z-index:2147483001;pointer-events:none}" +
			".h-alaa-status-dot.h-alaa-low{background:#e74c3c}" +
			".h-alaa-panel{position:fixed;bottom:88px;inset-inline-end:20px;width:380px;" +
			"max-width:calc(100vw - 32px);height:600px;max-height:calc(100vh - 120px);" +
			"background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.3);" +
			"z-index:2147482999;display:none;flex-direction:column;overflow:hidden}" +
			".h-alaa-panel.h-alaa-open{display:flex}" +
			".h-alaa-panel-head{background:#1D2D44;color:#fff;padding:10px 14px;" +
			"display:flex;align-items:center;gap:10px;flex:0 0 auto}" +
			".h-alaa-panel-head b{font-size:14px;flex:1}" +
			".h-alaa-panel-close{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;" +
			"line-height:1;padding:0 4px}" +
			".h-alaa-panel iframe{flex:1;border:0;width:100%}";
		document.head.appendChild(style);
	}

	function injectButton() {
		if (document.querySelector(".h-alaa-fab")) return;
		injectStyles();

		var panel = document.createElement("div");
		panel.className = "h-alaa-panel";
		panel.innerHTML =
			'<div class="h-alaa-panel-head"><b>ألاء</b><button type="button" class="h-alaa-panel-close" aria-label="إغلاق">×</button></div>'
			+ '<iframe title="ألاء"></iframe>';
		document.body.appendChild(panel);
		var iframe = panel.querySelector("iframe");
		var closeBtn = panel.querySelector(".h-alaa-panel-close");
		closeBtn.addEventListener("click", function () {
			panel.classList.remove("h-alaa-open");
		});

		var btn = document.createElement("button");
		btn.className = "h-alaa-fab";
		btn.type = "button";
		btn.title = "ألاء — مساعد Horizon الذكي";
		btn.setAttribute("aria-label", "ألاء — مساعد Horizon الذكي");

		var img = document.createElement("img");
		img.src = "/assets/alaa_widget/images/alaa/alaa-avatar.png";
		img.alt = "";
		btn.appendChild(img);

		var dot = document.createElement("span");
		dot.className = "h-alaa-status-dot";
		document.body.appendChild(dot);

		fetch(window.location.origin + "/alaa/api/widget-status?site=" + encodeURIComponent(window.location.hostname))
			.then(function (r) { return r.json(); })
			.then(function (j) { if (j && j.low) dot.classList.add("h-alaa-low"); })
			.catch(function () { /* الحالة تجميلية — فشل الجلب لا يمنع الزر من العمل */ });

		var loaded = false;
		btn.addEventListener("click", function () {
			var willOpen = !panel.classList.contains("h-alaa-open");
			panel.classList.toggle("h-alaa-open");
			if (willOpen && !loaded) {
				loaded = true;
				frappe.call({
					method: "alaa_widget.api.alaa_sso.get_login_link",
					callback: function (r) {
						iframe.src = window.location.origin
							+ (r.message && r.message.url ? r.message.url : "/alaa/login");
					},
					error: function () {
						iframe.src = window.location.origin + "/alaa/login";
					},
				});
			}
		});

		document.body.appendChild(btn);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", injectButton);
	} else {
		injectButton();
	}

	// صفحات Frappe Desk تُبنى عبر router بلا إعادة تحميل كاملة — الزر لازم
	// يفضل موجود حتى لو DOM اتغيّر جذريًا، فنعيد الحقن في كل route change
	// (الحارس في أول injectButton يمنع التكرار).
	if (typeof frappe !== "undefined" && frappe.router && frappe.router.on) {
		frappe.router.on("change", injectButton);
	}
})();
