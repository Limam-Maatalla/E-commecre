const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const dnsPromises = dns.promises;

const DISPOSABLE_DOMAINS = new Set([
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "mailinator.com",
  "yopmail.com",
  "throwawaymail.com",
  "fakeinbox.com",
  "trashmail.com",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
]);

const validateRealEmail = async (email) => {
  if (!email || typeof email !== "string") {
    return { valid: false, reason: "البريد الإلكتروني مطلوب" };
  }

  const trimmedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { valid: false, reason: "صيغة البريد الإلكتروني غير صحيحة" };
  }

  const domain = trimmedEmail.split("@")[1];

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      reason: "لا يُسمح باستخدام عناوين البريد الإلكتروني المؤقتة أو الوهمية",
    };
  }

  try {
    const mxRecords = await dnsPromises.resolveMx(domain);
    if (!mxRecords || mxRecords.length === 0) {
      return {
        valid: false,
        reason: "نطاق البريد الإلكتروني هذا لا يملك خادم بريد حقيقي",
      };
    }
    return { valid: true };
  } catch (err) {
    console.error("DNS MX Error:", err.code);

    // رفض البريد فقط إذا كان النطاق غير موجود فعلاً
    if (err.code === "ENOTFOUND" || err.code === "ENODATA") {
      return {
        valid: false,
        reason: "البريد الإلكتروني المدخل غير موجود أو غير نشط، يرجى إدخال بريد إلكتروني حقيقي",
      };
    }

    // السماح بالمرور إذا كان الخطأ من الشبكة أو جدار الحماية (مثل ECONNREFUSED أو ETIMEOUT)
    return { valid: true };
  }
};

module.exports = validateRealEmail;