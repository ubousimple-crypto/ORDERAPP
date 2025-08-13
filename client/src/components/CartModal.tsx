import { X, ShoppingCart, Trash2 } from 'lucide-react';
import { formatPrice } from '@/lib/formatters';
import type { CartItem } from '@/hooks/useCart';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  totalPrice: number;
}

export default function CartModal({ 
  isOpen, 
  onClose, 
  cartItems, 
  onRemoveItem, 
  onClearCart, 
  onCheckout,
  totalPrice 
}: CartModalProps) {
  if (!isOpen) return null;

  const isEmpty = cartItems.length === 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
      <div className="bg-white rounded-t-2xl w-full max-h-[85vh] overflow-y-auto">
        <div className="p-4">
          <div className="flex justify-between items-center mb-6 sticky top-0 bg-white pb-4 border-b">
            <h3 className="text-xl font-bold text-darkbrown">Giỏ hàng</h3>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>
          
          {isEmpty ? (
            <div className="text-center py-12">
              <ShoppingCart size={48} className="text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Giỏ hàng trống</p>
              <button 
                onClick={onClose}
                className="bg-primary hover:bg-orange-600 text-white px-6 py-2 rounded-lg"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-darkbrown">{item.product.name}</h4>
                      <button 
                        onClick={() => onRemoveItem(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Số lượng: {item.quantity}</p>
                    {item.selectedToppings.length > 0 && (
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Topping:</strong> {item.selectedToppings.map(t => t.name).join(', ')}
                      </div>
                    )}
                    {item.notes && (
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Ghi chú:</strong> {item.notes}
                      </div>
                    )}
                    <div className="text-primary font-bold">{formatPrice(item.totalPrice)}</div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-semibold">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold text-darkbrown">
                  <span>Tổng cộng:</span>
                  <span className="text-primary">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              
              <div className="space-y-3">
                <button 
                  onClick={() => {
                    if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
                      onClearCart();
                    }
                  }}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-medium transition-colors"
                >
                  Xóa toàn bộ giỏ hàng
                </button>
                <button 
                  onClick={onCheckout}
                  className="w-full bg-primary hover:bg-orange-600 text-white py-3 rounded-lg font-semibold text-lg transition-colors"
                >
                  Đặt hàng
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
