/* script.js — updated WhatsApp handling, defensive DOM access, no theme logic */

/* Constants */
var WHATSAPP_PHONE = "923452662274"; // digits only, no +, no spaces
var OWNER_EMAIL = "asiyaalirana001@gmail.com";
var FIXED_USD = { 50: 67.14, 35: 47.00, 25: 33.57 };

/* Helpers */
function buildWhatsAppUrl(message) {
    var encoded = encodeURIComponent(message || "");
    return "https://api.whatsapp.com/send?phone=" + WHATSAPP_PHONE + "&text=" + encoded;
}

function openWhatsAppWithMessage(message) {
    var url = buildWhatsAppUrl(message);
    try {
        window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
        window.location.href = url;
    }
}

/* DOM ready */
document.addEventListener("DOMContentLoaded", function() {
    // Mobile menu toggle
    var menuToggle = document.getElementById("menuToggle");
    var nav = document.getElementById("nav");
    if (menuToggle && nav) {
        menuToggle.addEventListener("click", function() {
            if (nav.classList.contains("open")) {
                nav.classList.remove("open");
                nav.style.display = "";
            } else {
                nav.classList.add("open");
                nav.style.display = "flex";
                nav.style.flexDirection = "column";
            }
        });
    }

    // Apply fixed USD values
    var usdEls = document.querySelectorAll(".usd[data-gbp]");
    for (var u = 0; u < usdEls.length; u++) {
        var el = usdEls[u];
        var gbp = Number(el.getAttribute("data-gbp"));
        if (FIXED_USD[gbp]) {
            el.textContent = "(~$" + FIXED_USD[gbp].toFixed(2) + ")";
        }
    }

    // Ensure whatsapp-inline anchors have proper href and attach click handlers
    var whatsappBtns = document.querySelectorAll(".whatsapp-inline");
    for (var i = 0; i < whatsappBtns.length; i++) {
        (function(btn) {
            // Normalize href so right-click/open-in-new-tab works
            var baseHref = "https://api.whatsapp.com/send?phone=" + WHATSAPP_PHONE + "&text=";
            if (!btn.getAttribute("href") || btn.getAttribute("href") === "#" || btn.getAttribute("href").indexOf("whatsapp") === -1) {
                btn.setAttribute("href", baseHref);
                btn.setAttribute("target", "_blank");
                btn.setAttribute("rel", "noopener noreferrer");
            }
            // Remove underline if any inline style or default exists
            btn.style.textDecoration = "none";

            // Click handler to open with prefilled message
            btn.addEventListener("click", function(e) {
                // Only handle primary clicks
                if (e.button !== 0) return;
                e.preventDefault();
                var plan = btn.getAttribute("data-plan") || "Inquiry";
                var message = "Assalamu Alaikum, I am interested in the " + plan + ".\nParent name: \nStudent name: \nAge: \nGender: \nPreferred days/times: \nEmail: \nPhone: ";
                openWhatsAppWithMessage(message);
            });
        })(whatsappBtns[i]);
    }

    // Hero trial button
    var bookTrial = document.getElementById("bookTrial");
    if (bookTrial) {
        bookTrial.addEventListener("click", function(e) {
            e.preventDefault();
            openWhatsAppWithMessage("Assalamu Alaikum, I would like to book a free trial lesson.\nParent name: \nStudent name: \nAge: \nPreferred days/times: ");
        });
    }

    // Quick templates
    var msgTrial = document.getElementById("msgTrial");
    if (msgTrial) {
        msgTrial.addEventListener("click", function() {
            openWhatsAppWithMessage("Assalamu Alaikum, I would like to book a free trial lesson for my child. Parent: \nStudent: \nAge: \nPreferred days/times: ");
        });
    }
    var msgInfo = document.getElementById("msgInfo");
    if (msgInfo) {
        msgInfo.addEventListener("click", function() {
            openWhatsAppWithMessage("Assalamu Alaikum, please send more information about courses, schedules, and payment methods.");
        });
    }
    var msgEnroll = document.getElementById("msgEnroll");
    if (msgEnroll) {
        msgEnroll.addEventListener("click", function() {
            openWhatsAppWithMessage("Assalamu Alaikum, I would like to start enrollment. Parent: \nStudent: \nAge: \nPreferred plan: ");
        });
    }

    // Footer WhatsApp and email links
    var waNumber = document.getElementById("waNumber");
    if (waNumber) {
        waNumber.setAttribute("href", "https://api.whatsapp.com/send?phone=" + WHATSAPP_PHONE);
        waNumber.setAttribute("target", "_blank");
        waNumber.setAttribute("rel", "noopener noreferrer");
        waNumber.style.textDecoration = "none";
    }
    var emailLink = document.getElementById("emailLink");
    if (emailLink) {
        emailLink.setAttribute("href", "mailto:" + OWNER_EMAIL);
    }

    // Enrollment form -> WhatsApp
    var enrollForm = document.getElementById("enrollForm");
    if (enrollForm) {
        enrollForm.addEventListener("submit", function(e) {
            e.preventDefault();
            var data = new FormData(enrollForm);
            var message = "Assalamu Alaikum, I would like to enroll.\nParent: " + (data.get("parentName") || "") + "\nEmail: " + (data.get("email") || "") + "\nPhone: " + (data.get("phone") || "") + "\nStudent: " + (data.get("studentName") || "") + "\nAge: " + (data.get("age") || "") + "\nGender: " + (data.get("gender") || "") + "\nPlan: " + (data.get("planSelect") || "") + "\nNotes: " + (data.get("notes") || "");
            openWhatsAppWithMessage(message);
        });
    }

    // Send email button (mailto)
    var sendEmailBtn = document.getElementById("sendEmail");
    if (sendEmailBtn) {
        sendEmailBtn.addEventListener("click", function() {
            var parentName = (document.getElementById("parentName") || {}).value || "";
            var studentName = (document.getElementById("studentName") || {}).value || "";
            var plan = (document.getElementById("planSelect") || {}).value || "";
            var subject = encodeURIComponent("Enrollment Inquiry — Quran Academy");
            var body = encodeURIComponent("Assalamu Alaikum,\n\nParent: " + parentName + "\nStudent: " + studentName + "\nPreferred Plan: " + plan + "\n\nPlease provide next steps for enrollment and payment.\n\nJazakAllah.");
            window.location.href = "mailto:" + OWNER_EMAIL + "?subject=" + subject + "&body=" + body;
        });
    }

    // Custom plan preview and send
    var previewBtn = document.getElementById("previewCustom");
    if (previewBtn) {
        previewBtn.addEventListener("click", function() {
            var lessons = (document.getElementById("customLessons") || {}).value || "2";
            var duration = (document.getElementById("customDuration") || {}).value || "45";
            var price = parseFloat((document.getElementById("customPrice") || {}).value || "0");
            var usd = FIXED_USD[price] ? FIXED_USD[price].toFixed(2) : (price ? (price * 1.27).toFixed(2) : "—");
            var negotiable = document.getElementById("negotiableCheckbox") && document.getElementById("negotiableCheckbox").checked ? "Yes (negotiable)" : "No";
            var previewEl = document.getElementById("customPreview");
            if (previewEl) {
                previewEl.textContent = "Custom plan preview: " + lessons + " lessons/week • " + duration + " min each • £" + price + " per month (~$" + usd + "). Negotiable: " + negotiable + ".";
            }
        });
    }
    var sendCustomBtn = document.getElementById("sendCustom");
    if (sendCustomBtn) {
        sendCustomBtn.addEventListener("click", function() {
            var lessons = (document.getElementById("customLessons") || {}).value || "2";
            var duration = (document.getElementById("customDuration") || {}).value || "45";
            var price = parseFloat((document.getElementById("customPrice") || {}).value || "0");
            var negotiable = document.getElementById("negotiableCheckbox") && document.getElementById("negotiableCheckbox").checked ? "Yes - negotiable" : "No";
            var message = "Assalamu Alaikum, I would like a custom plan.\nLessons/week: " + lessons + "\nDuration (min): " + duration + "\nProposed price (GBP): £" + price + "\nProposed price (USD approx): $" + (price * 1.27).toFixed(2) + "\nNegotiable: " + negotiable + "\nParent name: \nStudent name: \nAge: \nPreferred days/times: \nEmail: \nPhone: ";
            openWhatsAppWithMessage(message);
        });
    }

    // Subtle tilt effect for cards (mouse only)
    var tiltCards = document.querySelectorAll('.card-tilt');
    for (var t = 0; t < tiltCards.length; t++) {
        (function(card) {
            card.addEventListener('mousemove', function(e) {
                var rect = card.getBoundingClientRect();
                var x = (e.clientX - rect.left) / rect.width - 0.5;
                var y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = "rotateX(" + (-y * 4) + "deg) rotateY(" + (x * 5) + "deg) translateY(-6px)";
            });
            card.addEventListener('mouseleave', function() {
                card.style.transform = '';
            });
        })(tiltCards[t]);
    }
});