import { useState } from 'react';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { formatPrice, generateOrderText, createZaloUrl } from '@/lib/formatters';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { CartItem } from '@/hooks/useCart';

const checkoutSchema = z.object({
  customerName: z.string().min(1, 'Vui lòng nhập họ tên'),
  customerPhone: z.string().min(10, 'Số điện thoại không hợp lệ'),
  customerAddress: z.string().min(10, 'Vui lòng nhập địa chỉ chi tiết'),
  orderNotes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalPrice: number;
  onSubmit: (data: CheckoutFormData) => Promise<void>;
  isLoading: boolean;
}

export default function CheckoutModal({ 
  isOpen, 
  onClose, 
  cartItems, 
  totalPrice, 
  onSubmit,
  isLoading 
}: CheckoutModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      orderNotes: '',
    },
  });

  if (!isOpen) return null;

  const handleSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOrderViaZalo = () => {
    const formData = form.getValues();
    
    if (!formData.customerName || !formData.customerPhone || !formData.customerAddress) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    const orderData = {
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      customerAddress: formData.customerAddress,
      orderNotes: formData.orderNotes,
      items: cartItems.map(item => ({
        productName: item.product.name,
        quantity: item.quantity,
        selectedToppings: item.selectedToppings,
        notes: item.notes,
        totalPrice: item.totalPrice,
      })),
      total: totalPrice,
    };

    const orderText = generateOrderText(orderData);
    const zaloUrl = createZaloUrl(orderText);
    window.open(zaloUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
      <div className="bg-white rounded-t-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4">
          <div className="flex justify-between items-center mb-6 sticky top-0 bg-white pb-4 border-b">
            <h3 className="text-xl font-bold text-darkbrown">Thông tin đặt hàng</h3>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-darkbrown font-medium">Họ và tên *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Nhập họ và tên"
                        className="border-gray-200 focus:ring-primary focus:border-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-darkbrown font-medium">Số điện thoại *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="tel"
                        placeholder="Nhập số điện thoại"
                        className="border-gray-200 focus:ring-primary focus:border-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="customerAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-darkbrown font-medium">Địa chỉ giao hàng *</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Nhập địa chỉ chi tiết"
                        rows={3}
                        className="border-gray-200 focus:ring-primary focus:border-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="orderNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-darkbrown font-medium">Ghi chú đơn hàng</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Ghi chú thêm cho đơn hàng..."
                        rows={3}
                        className="border-gray-200 focus:ring-primary focus:border-primary"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-darkbrown mb-3">Đơn hàng của bạn</h4>
                <div className="space-y-2 mb-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.product.name} x{item.quantity}</span>
                      <span>{formatPrice(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center text-lg font-bold text-primary">
                    <span>Tổng cộng:</span>
                    <span>{formatPrice(totalPrice)}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <Button 
                  type="button"
                  onClick={handleOrderViaZalo}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  disabled={isSubmitting || isLoading}
                >
                  <i className="fab fa-facebook-messenger mr-2"></i>
                  Đặt hàng qua Zalo
                </Button>
                <Button 
                  type="submit"
                  className="w-full bg-primary hover:bg-orange-600 text-white font-semibold"
                  disabled={isSubmitting || isLoading}
                >
                  {isSubmitting || isLoading ? 'Đang gửi...' : 'Gửi đơn hàng'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
