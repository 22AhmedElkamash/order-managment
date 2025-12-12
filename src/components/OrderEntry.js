import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import './OrderEntry.css';

const OrderEntry = () => {
  const [formData, setFormData] = useState({
    orderNumber: '',
    sender: '',
    recipient: '',
    phone: '',
    address: '',
    price: '',
    shipping: '',
    notes: '',
    status: 'جاري',
    deliveryPerson: '',
  });

  const [senders, setSenders] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [autoFilled, setAutoFilled] = useState(false);

  useEffect(() => {
    fetchSenders();
    fetchOrders();
    fetchDeliveryPersons();
    generateOrderNumber();
  }, []);

  const generateOrderNumber = () => {
    const date = new Date();
    // استخدام تاريخ قصير + رقم عشوائي
    const year = date.getFullYear().toString().slice(-2); // آخر رقمين من السنة
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0'); // رقم عشوائي 4 أرقام
    const orderNum = `${year}${month}${day}-${randomNum}`;
    setFormData(prev => ({ ...prev, orderNumber: orderNum }));
  };

  const fetchSenders = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/senders');
      setSenders(response.data);
    } catch (error) {
      console.error('Error fetching senders:', error);
    }
  };

  const fetchDeliveryPersons = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/delivery');
      setDeliveryPersons(response.data);
    } catch (error) {
      console.error('Error fetching delivery persons:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const findCustomerByPhone = (phone) => {
    if (!phone || phone.length < 3) return null;
    
    // تنظيف رقم التليفون (إزالة المسافات والأرقام غير الضرورية)
    const cleanPhone = phone.trim().replace(/\s+/g, '');
    
    // البحث في الطلبات السابقة عن نفس رقم التليفون
    // البحث عن آخر طلب لهذا الرقم
    const customerOrders = orders.filter(order => {
      if (!order.phone) return false;
      const orderPhone = order.phone.trim().replace(/\s+/g, '');
      return orderPhone === cleanPhone;
    });
    
    if (customerOrders.length > 0) {
      // أخذ آخر طلب (الأحدث)
      const sortedOrders = customerOrders.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });
      const lastOrder = sortedOrders[0];
      return {
        recipient: lastOrder.recipient || '',
        address: lastOrder.address || '',
      };
    }
    
    return null;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // إذا تم تغيير رقم التليفون، ابحث عن بيانات العميل
    if (name === 'phone' && value) {
      const customerData = findCustomerByPhone(value);
      if (customerData) {
        // ملء البيانات تلقائياً
        setFormData(prev => ({
          ...prev,
          [name]: value,
          recipient: customerData.recipient,
          address: customerData.address,
        }));
        setAutoFilled(true);
        // إخفاء الرسالة بعد 3 ثواني
        setTimeout(() => setAutoFilled(false), 3000);
        return;
      } else {
        setAutoFilled(false);
      }
    }
    
    // إذا تم تغيير الاسم أو العنوان يدوياً، إخفاء الرسالة
    if (name === 'recipient' || name === 'address') {
      setAutoFilled(false);
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/orders', formData);
      alert('تم إضافة الطلب بنجاح!');
      setFormData({
        orderNumber: '',
        sender: '',
        recipient: '',
        phone: '',
        address: '',
        price: '',
        shipping: '',
        notes: '',
        status: 'جاري',
        deliveryPerson: '',
      });
      setAutoFilled(false);
      generateOrderNumber();
      fetchOrders();
    } catch (error) {
      console.error('Error adding order:', error);
      alert('حدث خطأ أثناء إضافة الطلب');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:3001/api/orders/${orderId}`, {
        status: newStatus,
      });
      fetchOrders();
      alert('تم تحديث الحالة بنجاح!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('حدث خطأ أثناء تحديث الحالة');
    }
  };

  const updateOrderDelivery = async (orderId, deliveryPerson) => {
    try {
      await axios.put(`http://localhost:3001/api/orders/${orderId}`, {
        deliveryPerson: deliveryPerson || null,
      });
      fetchOrders();
      if (deliveryPerson) {
        alert('تم تعيين المندوب بنجاح!');
      } else {
        alert('تم إلغاء تعيين المندوب!');
      }
    } catch (error) {
      console.error('Error updating delivery:', error);
      alert('حدث خطأ أثناء تعيين المندوب');
    }
  };

  const generateReceipt = async (order) => {
    // إنشاء HTML للبوليصه مع دعم كامل للعربية
    const receiptHTML = `
      <div style="direction: rtl; font-family: 'Arial', 'Tahoma', sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
        <h1 style="text-align: center; color: #2c3e50; margin-bottom: 30px;">بوليصه شحن</h1>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr style="background-color: #34495e; color: white;">
            <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">البيان</th>
            <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">القيمة</th>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">رقم البوليصه</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.orderNumber || ''}</td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">الراسل</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.sender || ''}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">المرسل إليه</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.recipient || ''}</td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">رقم التليفون</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.phone || ''}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">العنوان</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.address || ''}</td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">السعر</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.price || 0} ج.م</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">الشحن</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.shipping || 0} ج.م</td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">الحالة</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${order.status || ''}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">ملاحظات</td>
            <td style="padding: 10px; border: 1px solid #ddd; min-height: 50px;">${order.notes || '&nbsp;'}</td>
          </tr>
        </table>
        <div style="margin-top: 20px; text-align: left; color: #7f8c8d; font-size: 12px;">
          <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</p>
        </div>
      </div>
    `;

    // إنشاء نافذة جديدة للطباعة/الحفظ كـ PDF
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>بوليصه شحن - ${order.orderNumber}</title>
          <style>
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: 'Arial', 'Tahoma', 'DejaVu Sans', sans-serif; 
              direction: rtl;
            }
            @media print {
              body { margin: 0; padding: 10px; }
              @page { 
                margin: 1cm; 
                size: A4;
              }
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              padding: 10px;
              border: 1px solid #ddd;
              text-align: right;
            }
          </style>
        </head>
        <body>
          ${receiptHTML}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="order-entry">
      <h1>إدخال الطلبات</h1>
      
      <div className="order-form-container">
        <form onSubmit={handleSubmit} className="order-form">
          <div className="form-row">
            <div className="form-group">
              <label>رقم البوليصه / الأوردر</label>
              <input
                type="text"
                name="orderNumber"
                value={formData.orderNumber}
                onChange={handleChange}
                required
                readOnly
              />
            </div>
            
            <div className="form-group">
              <label>الراسل *</label>
              <input
                type="text"
                name="sender"
                value={formData.sender}
                onChange={handleChange}
                list="senders-list"
                required
                placeholder="أدخل اسم الراسل"
              />
              <datalist id="senders-list">
                {senders.map((sender, idx) => (
                  <option key={idx} value={sender.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>المرسل إليه *</label>
              <input
                type="text"
                name="recipient"
                value={formData.recipient}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label>رقم التليفون *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="أدخل رقم التليفون للبحث التلقائي"
              />
              {autoFilled && (
                <div className="auto-fill-message">
                  ✓ تم ملء بيانات العميل تلقائياً من الطلبات السابقة
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>العنوان *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>السعر (ج.م) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                step="0.01"
              />
            </div>
            
            <div className="form-group">
              <label>الشحن (ج.م) *</label>
              <input
                type="number"
                name="shipping"
                value={formData.shipping}
                onChange={handleChange}
                required
                step="0.01"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>الحالة</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="جاري">جاري</option>
                <option value="تم التسليم">تم التسليم</option>
                <option value="ملغي">ملغي</option>
                <option value="مؤجل">مؤجل</option>
                <option value="رجع">رجع</option>
              </select>
            </div>

            <div className="form-group">
              <label>المندوب</label>
              <select
                name="deliveryPerson"
                value={formData.deliveryPerson}
                onChange={handleChange}
              >
                <option value="">اختر المندوب</option>
                {deliveryPersons.filter(d => d.isActive).map((person) => (
                  <option key={person.name} value={person.name}>
                    {person.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>ملاحظات</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <button type="submit" className="submit-btn">
            إضافة الطلب
          </button>
        </form>
      </div>

      <div className="orders-list">
        <h2>الطلبات الأخيرة</h2>
        <div className="orders-table">
          <table>
            <thead>
              <tr>
                <th>رقم البوليصه</th>
                <th>الراسل</th>
                <th>المرسل إليه</th>
                <th>التليفون</th>
                <th>السعر</th>
                <th>المندوب</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 20).map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.sender}</td>
                  <td>{order.recipient}</td>
                  <td>{order.phone}</td>
                  <td>{order.price} ج.م</td>
                  <td>
                    <select
                      value={order.deliveryPerson || ''}
                      onChange={(e) => updateOrderDelivery(order.id, e.target.value)}
                      className="delivery-select"
                    >
                      <option value="">لا يوجد</option>
                      {deliveryPersons.filter(d => d.isActive).map((person) => (
                        <option key={person.name} value={person.name}>
                          {person.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={`status-select status-${order.status}`}
                    >
                      <option value="جاري">جاري</option>
                      <option value="تم التسليم">تم التسليم</option>
                      <option value="ملغي">ملغي</option>
                      <option value="مؤجل">مؤجل</option>
                      <option value="رجع">رجع</option>
                    </select>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => generateReceipt(order)}
                        className="btn-receipt"
                        title="طباعة البوليصه"
                      >
                        📄
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderEntry;


