import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 20000,
});

// إرفاق التوكن تلقائيًا مع كل طلب إذا كان المستخدم مسجّلاً للدخول
api.interceptors.request.use(
  (config) => {
    try {
      const rawUserInfo = localStorage.getItem("userInfo");
      if (rawUserInfo) {
        const parsed = JSON.parse(rawUserInfo);
        const token = parsed?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch {
      // تجاهل أي قيمة تالفة في التخزين المحلي دون تعطيل الطلب
    }

    // إذا كان الطلب FormData، احذف Content-Type اليدوي ليضبطه المتصفح مع boundary تلقائياً
    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.friendlyMessage = "تعذر الاتصال بالخادم، تحقق من الاتصال بالإنترنت أو حالة الخادم.";
    }
    return Promise.reject(error);
  }
);

export default api;