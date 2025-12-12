import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './DeliverySheets.css';

const DeliverySheets = () => {
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [orders, setOrders] = useState([]);
  const [newDeliveryName, setNewDeliveryName] = useState('');

  useEffect(() => {
    fetchDeliveryPersons();
  }, []);

  useEffect(() => {
    if (selectedDelivery) {
      fetchDeliveryOrders(selectedDelivery);
    }
  }, [selectedDelivery]);

  const fetchDeliveryPersons = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/delivery');
      setDeliveryPersons(response.data);
    } catch (error) {
      console.error('Error fetching delivery persons:', error);
    }
  };

  const fetchDeliveryOrders = async (deliveryName) => {
    try {
      const response = await axios.get(
        `http://localhost:3001/api/delivery/${encodeURIComponent(deliveryName)}/orders`
      );
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching delivery orders:', error);
    }
  };

  const addDeliveryPerson = async () => {
    if (!newDeliveryName.trim()) return;
    
    try {
      await axios.post('http://localhost:3001/api/delivery', {
        name: newDeliveryName,
      });
      setNewDeliveryName('');
      fetchDeliveryPersons();
      alert('تم إضافة المندوب بنجاح!');
    } catch (error) {
      console.error('Error adding delivery person:', error);
      alert('حدث خطأ أثناء إضافة المندوب');
    }
  };

  const assignOrderToDelivery = async (orderId) => {
    if (!selectedDelivery) {
      alert('يرجى اختيار مندوب أولاً');
      return;
    }

    try {
      await axios.post(`http://localhost:3001/api/delivery/${encodeURIComponent(selectedDelivery)}/assign`, {
        orderId,
      });
      fetchDeliveryOrders(selectedDelivery);
      alert('تم تعيين الطلب للمندوب بنجاح!');
    } catch (error) {
      console.error('Error assigning order:', error);
      alert('حدث خطأ أثناء تعيين الطلب');
    }
  };

  const closeDeliverySheet = async () => {
    if (!selectedDelivery) return;

    if (window.confirm(`هل أنت متأكد من إغلاق شيت ${selectedDelivery}؟`)) {
      try {
        await axios.post(
          `http://localhost:3001/api/delivery/${encodeURIComponent(selectedDelivery)}/close`
        );
        alert('تم إغلاق الشيت بنجاح!');
        setSelectedDelivery(null);
        setOrders([]);
        fetchDeliveryPersons();
      } catch (error) {
        console.error('Error closing sheet:', error);
        alert('حدث خطأ أثناء إغلاق الشيت');
      }
    }
  };

  const updateOrderNote = async (orderId, note) => {
    try {
      await axios.put(`http://localhost:3001/api/orders/${orderId}`, {
        deliveryNote: note,
      });
      fetchDeliveryOrders(selectedDelivery);
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  return (
    <div className="delivery-sheets">
      <h1>شيتات المندوبين</h1>

      <div className="add-delivery-section">
        <input
          type="text"
          placeholder="اسم المندوب الجديد"
          value={newDeliveryName}
          onChange={(e) => setNewDeliveryName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addDeliveryPerson()}
          className="delivery-input"
        />
        <button onClick={addDeliveryPerson} className="btn-add">
          إضافة مندوب
        </button>
      </div>

      <div className="delivery-persons-grid">
        {deliveryPersons.map((person) => (
          <div
            key={person.name}
            className={`delivery-card ${selectedDelivery === person.name ? 'active' : ''}`}
            onClick={() => setSelectedDelivery(person.name)}
          >
            <h3>{person.name}</h3>
            <div className="delivery-stats">
              <span>عدد الطلبات: {person.orderCount || 0}</span>
            </div>
            <div className={`status-indicator ${person.isActive ? 'active' : 'closed'}`}>
              {person.isActive ? 'نشط' : 'مغلق'}
            </div>
          </div>
        ))}
      </div>

      {selectedDelivery && (
        <div className="delivery-details">
          <div className="details-header">
            <h2>شيت: {selectedDelivery}</h2>
            <button onClick={closeDeliverySheet} className="btn-close">
              إغلاق الشيت
            </button>
          </div>

          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>رقم البوليصه</th>
                  <th>الراسل</th>
                  <th>المرسل إليه</th>
                  <th>رقم التليفون</th>
                  <th>سعر الأوردر</th>
                  <th>ملاحظات</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.sender}</td>
                    <td>{order.recipient}</td>
                    <td>{order.phone}</td>
                    <td>{order.price} ج.م</td>
                    <td>
                      <textarea
                        defaultValue={order.deliveryNote || ''}
                        onBlur={(e) => updateOrderNote(order.id, e.target.value)}
                        className="note-textarea"
                        placeholder="ملاحظات عن الأوردر..."
                        rows="2"
                      />
                    </td>
                    <td>
                      <button
                        onClick={() => {
                          const newPrice = prompt('أدخل السعر المعدل:', order.price);
                          if (newPrice) {
                            axios.put(`http://localhost:3001/api/orders/${order.id}`, {
                              price: newPrice,
                              priceModified: true,
                            }).then(() => {
                              fetchDeliveryOrders(selectedDelivery);
                              alert('تم تعديل السعر!');
                            });
                          }
                        }}
                        className="btn-edit"
                      >
                        تعديل السعر
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliverySheets;
