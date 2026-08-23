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
//
// 🔴 الهيدر شريطٌ رفيعٌ بزرّ إغلاق فقط (بلا أفاتار/اسم): بلاغ المالك
// "الأيقونة مكرّرة" — واجهة ألاء داخل iframe لها هيدرها الكامل (أفاتار
// + اسم + حالة)، فأيّ هيدر هوية هنا يكرّره. نكتفي بشريط الإغلاق.
(function () {
	function injectStyles() {
		if (document.getElementById("h-alaa-fab-style")) return;
		var style = document.createElement("style");
		style.id = "h-alaa-fab-style";
		style.textContent =
			// الأيقونة 78 (+50% بطلب المالك). بلا overflow:hidden — الصورة
			// تقصّ نفسها بـborder-radius، فتصير الأيقونة سياقَ تموضعٍ لأبنائها.
			".h-alaa-fab{position:fixed;bottom:20px;inset-inline-end:20px;width:78px;height:78px;" +
			"border-radius:50%;border:2px solid #1D2D44;padding:0;" +
			"cursor:pointer;box-shadow:0 3px 14px rgba(0,0,0,.28);z-index:2147483000;background:#fff;" +
			"transition:transform .15s ease}" +
			".h-alaa-fab.h-alaa-hidden{display:none}" +
			".h-alaa-fab:hover{transform:scale(1.06)}" +
			".h-alaa-fab img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}" +
			// النقطة ابنٌ absolute للأيقونة — تلتصق بزاويتها دائمًا (بلاغ سابق:
			// كانت fixed بإحداثيات ثابتة فتُقصّ نصفها على المحيط).
			".h-alaa-status-dot{position:absolute;top:5px;inset-inline-end:5px;width:16px;height:16px;" +
			"border-radius:50%;background:#2ecc71;border:2.5px solid #fff;transition:background .2s;" +
			"box-shadow:0 1px 3px rgba(0,0,0,.3);z-index:1;pointer-events:none}" +
			".h-alaa-status-dot.h-alaa-low{background:#e74c3c}" +
			// زرّ إغلاق الأيقونة (بلاغ المالك: "تقبل الإغلاق عند اللزوم، ومع
			// إعادة التحميل تظهر") — يخفيها بـclass فتبقى في DOM (تغيّر
			// المسار لا يعيد حقنها)، وأيّ reload يعيد البناء فتظهر. span لا
			// button (تفادي زرّ داخل زرّ).
			".h-alaa-fab-dismiss{position:absolute;top:2px;inset-inline-start:2px;width:20px;height:20px;" +
			"border-radius:50%;background:rgba(29,45,68,.85);color:#fff;font-size:14px;line-height:20px;" +
			"text-align:center;cursor:pointer;z-index:2;opacity:.9;transition:opacity .15s;" +
			"box-shadow:0 1px 3px rgba(0,0,0,.3)}" +
			".h-alaa-fab-dismiss:hover{opacity:1}" +
			// فقاعة ترحيب (بلاغ المالك: تظهر بعد 10ث من فتح الصفحة، تبقى 30ث،
			// ثم تُغلَق تلقائيًا حتى لا تشتّت المستخدم).
			".h-alaa-bubble{position:fixed;bottom:112px;inset-inline-end:22px;max-width:232px;" +
			"background:#fff;color:#1D2D44;padding:13px 15px;border-radius:15px;" +
			"box-shadow:0 8px 30px rgba(0,0,0,.22);font-size:13.5px;line-height:1.7;font-weight:500;" +
			"z-index:2147482998;display:none;text-align:start}" +
			".h-alaa-bubble.h-alaa-show{display:block;animation:h-alaa-pop .3s ease}" +
			"@keyframes h-alaa-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}" +
			".h-alaa-bubble::after{content:'';position:absolute;bottom:-6px;inset-inline-end:30px;" +
			"width:13px;height:13px;background:#fff;transform:rotate(45deg);" +
			"box-shadow:3px 3px 6px rgba(0,0,0,.06)}" +
			".h-alaa-bubble b{color:#1D2D44;font-weight:800}" +
			".h-alaa-panel{position:fixed;bottom:108px;inset-inline-end:20px;width:380px;" +
			"max-width:calc(100vw - 32px);height:600px;max-height:calc(100dvh - 140px);" +
			"background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.3);" +
			"z-index:2147482999;display:none;flex-direction:column;overflow:hidden}" +
			".h-alaa-panel.h-alaa-open{display:flex}" +
			// شريط رفيع بزرّ إغلاق فقط — بلا هوية (تتكفّل بها واجهة ألاء داخله).
			".h-alaa-panel-head{background:#1D2D44;padding:0;flex:0 0 auto;height:40px;" +
			"display:flex;align-items:center}" +
			".h-alaa-panel-close{background:none;border:0;color:#fff;font-size:24px;cursor:pointer;" +
			"line-height:1;padding:0 14px;opacity:.9;transition:opacity .15s}" +
			".h-alaa-panel-close:hover{opacity:1}" +
			".h-alaa-panel iframe{flex:1;border:0;width:100%}" +
			// شريط تحميل يغطّي الأبيض أثناء تحويلات SSO/SSR حتى load.
			".h-alaa-loading{position:absolute;left:0;right:0;bottom:0;top:40px;background:#fff;" +
			"display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;" +
			"z-index:1;padding:24px;text-align:center}" +
			".h-alaa-loading.h-alaa-hide{display:none}" +
			".h-alaa-spinner{width:40px;height:40px;border:3px solid #E2E8F0;border-top-color:#1D2D44;" +
			"border-radius:50%;animation:h-alaa-spin .8s linear infinite}" +
			"@keyframes h-alaa-spin{to{transform:rotate(360deg)}}" +
			".h-alaa-loading p{font-size:13.5px;color:#64748B;margin:0;line-height:1.6;max-width:240px}";
		document.head.appendChild(style);
	}

	function injectButton() {
		if (document.querySelector(".h-alaa-fab")) return;
		injectStyles();

		var panel = document.createElement("div");
		panel.className = "h-alaa-panel";
		panel.innerHTML =
			'<div class="h-alaa-panel-head"><button type="button" class="h-alaa-panel-close" aria-label="إغلاق">&times;</button></div>'
			+ '<div class="h-alaa-loading"><div class="h-alaa-spinner"></div><p>جارٍ فتح محادثتك مع ألاء…</p></div>'
			+ '<iframe title="ألاء"></iframe>';
		document.body.appendChild(panel);
		var iframe = panel.querySelector("iframe");
		var loading = panel.querySelector(".h-alaa-loading");
		panel.querySelector(".h-alaa-panel-close").addEventListener("click", function () {
			panel.classList.remove("h-alaa-open");
		});
		iframe.addEventListener("load", function () {
			if (iframe.src) loading.classList.add("h-alaa-hide");
		});

		// فقاعة الترحيب
		var bubble = document.createElement("div");
		bubble.className = "h-alaa-bubble";
		bubble.innerHTML = "👋 <b>محتاج مساعدة؟</b><br>اسأل ألاء عن أي بيانات في نظامك.";
		document.body.appendChild(bubble);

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
		btn.appendChild(dot);

		// زرّ إغلاق الأيقونة
		var dismiss = document.createElement("span");
		dismiss.className = "h-alaa-fab-dismiss";
		dismiss.title = "إخفاء (تظهر عند إعادة تحميل الصفحة)";
		dismiss.innerHTML = "&times;";
		dismiss.addEventListener("click", function (e) {
			e.stopPropagation();
			btn.classList.add("h-alaa-hidden");
			panel.classList.remove("h-alaa-open");
			bubble.classList.remove("h-alaa-show");
		});
		btn.appendChild(dismiss);

		fetch(window.location.origin + "/alaa/api/widget-status?site=" + encodeURIComponent(window.location.hostname))
			.then(function (r) { return r.json(); })
			.then(function (j) { if (j && j.low) dot.classList.add("h-alaa-low"); })
			.catch(function () { /* الحالة تجميلية — فشل الجلب لا يمنع الزر من العمل */ });

		var loaded = false;
		btn.addEventListener("click", function () {
			bubble.classList.remove("h-alaa-show");
			var willOpen = !panel.classList.contains("h-alaa-open");
			panel.classList.toggle("h-alaa-open");
			if (willOpen && !loaded) {
				loaded = true;
				loading.classList.remove("h-alaa-hide");
				setTimeout(function () { loading.classList.add("h-alaa-hide"); }, 12000);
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

		// فقاعة الترحيب: تظهر بعد 10ث، تبقى 30ث ثم تُغلَق — ما لم تُخفَ
		// الأيقونة أو تُفتَح اللوحة قبلها.
		setTimeout(function () {
			if (btn.classList.contains("h-alaa-hidden") || panel.classList.contains("h-alaa-open")) return;
			bubble.classList.add("h-alaa-show");
			setTimeout(function () { bubble.classList.remove("h-alaa-show"); }, 30000);
		}, 10000);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", injectButton);
	} else {
		injectButton();
	}

	// صفحات Frappe Desk تُبنى عبر router بلا إعادة تحميل كاملة — الزر لازم
	// يفضل موجود حتى لو DOM اتغيّر جذريًا، فنعيد الحقن في كل route change
	// (الحارس في أول injectButton يمنع التكرار — وبه تبقى الأيقونة المُخفاة
	// مخفيّة حتى reload، وهو بالضبط سلوك الإغلاق المطلوب).
	if (typeof frappe !== "undefined" && frappe.router && frappe.router.on) {
		frappe.router.on("change", injectButton);
	}
})();

// تنقيل desk من أزرار ألاء (goto) — الرسالة من iframe نفس الأصل حصرًا،
// والمسار محصور بمحارف آمنة قبل التمرير لـfrappe.set_route
window.addEventListener("message", function (e) {
	if (e.origin !== window.location.origin) return;
	var d = e.data;
	if (!d || d.type !== "alaa_goto" || typeof d.route !== "string") return;
	if (!/^[A-Za-z0-9\-\/_%. ]{1,120}$/.test(d.route)) return;
	if (window.frappe && frappe.set_route) {
		frappe.set_route.apply(null, d.route.split("/"));
	} else {
		window.location.href = "/app/" + d.route;
	}
});
