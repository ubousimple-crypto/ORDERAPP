import { useState, useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { formatPrice } from '@/lib/formatters';
import type { Product, Topping } from '@shared/schema';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, toppings: Topping[], notes?: string) => void;
}

export default function ProductModal({ product, isOpen, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen && product) {
      setQuantity(1);
      setSelectedToppings([]);
      setNotes('');
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const handleToppingChange = (topping: Topping, checked: boolean) => {
    if (checked) {
      setSelectedToppings(prev => [...prev, topping]);
    } else {
      setSelectedToppings(prev => prev.filter(t => t.id !== topping.id));
    }
  };

  const getTotalPrice = () => {
    const toppingsPrice = selectedToppings.reduce((sum, topping) => sum + topping.price, 0);
    return (product.price + toppingsPrice) * quantity;
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity, selectedToppings, notes || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
      <div className="bg-white rounded-t-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-darkbrown">{product.name}</h3>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="mb-4">
            <img 
              src={product.image || 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400'} 
              alt={product.name}
              className="w-full h-48 object-cover rounded-xl"
            />
          </div>
          
          <div className="mb-6">
            {product.description && (
              <p className="text-gray-600 mb-3">{product.description}</p>
            )}
            <p className="text-2xl font-bold text-primary">{formatPrice(product.price)}</p>
          </div>
          
          {product.toppings && product.toppings.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-darkbrown mb-3">Topping (tùy chọn)</h4>
              <div className="space-y-2">
                {product.toppings.map((topping) => (
                  <label 
                    key={topping.id}
                    className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-gray-50"
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-3 text-primary focus:ring-primary"
                        onChange={(e) => handleToppingChange(topping, e.target.checked)}
                        checked={selectedToppings.some(t => t.id === topping.id)}
                      />
                      <span className="text-darkbrown">{topping.name}</span>
                      {topping.isRequired && (
                        <span className="text-red-500 text-xs ml-2">(Bắt buộc)</span>
                      )}
                    </div>
                    <span className="text-primary font-medium">{formatPrice(topping.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-4">
            <span className="font-medium text-darkbrown">Số lượng:</span>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
              >
                <Minus size={16} />
              </button>
              <span className="font-semibold text-lg w-8 text-center">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
          
          <div className="mb-6">
            <label htmlFor="itemNotes" className="block font-medium text-darkbrown mb-2">
              Ghi chú cho món này:
            </label>
            <textarea 
              id="itemNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ví dụ: ít cay, không hành..." 
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              rows={3}
            />
          </div>
          
          <button 
            onClick={handleAddToCart}
            className="w-full bg-primary hover:bg-orange-600 text-white py-3 rounded-lg font-semibold text-lg transition-colors"
          >
            Thêm vào giỏ - {formatPrice(getTotalPrice())}
          </button>
        </div>
      </div>
    </div>
  );
}
