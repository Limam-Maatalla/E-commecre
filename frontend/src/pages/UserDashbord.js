import React, { useState } from "react";
import { Button } from "react-bootstrap";
import PaymentAndChatModal from "../components/PaymentAndChatModal"; // استيراد المكون

const UserDashboard = () => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const amountToPay = 50; // المبلغ المراد دفعه أو شحنه (مثال)

  return (
    <div className="container py-4">
      <h3>لوحة تحكم المستخدم</h3>
      <p>قم بشحن رصيدك أو إتمام الدفع عبر التطبيقات البنكية.</p>

      {/* زر يفتح نافذة الدفع والتواصل */}
      <Button variant="success" onClick={() => setShowPaymentModal(true)}>
        دفع وشحن الرصيد
      </Button>

      {/* إدراج النافذة المنبثقة هنا */}
      <PaymentAndChatModal
        show={showPaymentModal}
        handleClose={() => setShowPaymentModal(false)}
        amountToPay={amountToPay}
      />
    </div>
  );
};

export default UserDashboard;