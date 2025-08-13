export function formatPrice(price: number): string {
  return price.toLocaleString('vi-VN') + 'đ';
}

export function formatPhoneNumber(phone: string): string {
  // Format Vietnamese phone numbers
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  return phone;
}

export function generateOrderText(order: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  orderNotes?: string;
  items: Array<{
    productName: string;
    quantity: number;
    selectedToppings: Array<{ name: string; price: number }>;
    notes?: string;
    totalPrice: number;
  }>;
  total: number;
}): string {
  let orderText = `🍚 ĐƠN HÀNG CƠM NHÀ\n\n`;
  orderText += `📞 Khách hàng: ${order.customerName}\n`;
  orderText += `📱 SĐT: ${formatPhoneNumber(order.customerPhone)}\n`;
  orderText += `📍 Địa chỉ: ${order.customerAddress}\n\n`;
  orderText += `🍽️ CHI TIẾT ĐƠN HÀNG:\n`;
  
  order.items.forEach((item, index) => {
    orderText += `\n${index + 1}. ${item.productName}\n`;
    orderText += `   Số lượng: ${item.quantity}\n`;
    
    if (item.selectedToppings.length > 0) {
      orderText += `   Topping: ${item.selectedToppings.map(t => t.name).join(', ')}\n`;
    }
    
    if (item.notes) {
      orderText += `   Ghi chú: ${item.notes}\n`;
    }
    
    orderText += `   Thành tiền: ${formatPrice(item.totalPrice)}\n`;
  });
  
  orderText += `\n💰 TỔNG CỘNG: ${formatPrice(order.total)}\n`;
  
  if (order.orderNotes) {
    orderText += `\n📝 Ghi chú chung: ${order.orderNotes}`;
  }
  
  return orderText;
}

export function createZaloUrl(orderText: string, phoneNumber: string = "0926686767"): string {
  return `https://zalo.me/${phoneNumber}?text=${encodeURIComponent(orderText)}`;
}
