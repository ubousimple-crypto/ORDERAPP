import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/useCart';
import { apiRequest } from '@/lib/queryClient';
import Header from '@/components/Header';
import SearchAndFilter from '@/components/SearchAndFilter';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import CartModal from '@/components/CartModal';
import CheckoutModal from '@/components/CheckoutModal';
import type { Product } from '@shared/schema';

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const {
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    getTotalItems,
    getTotalPrice,
  } = useCart();

  // Fetch products
  const { data: productsData, isLoading, error } = useQuery({
    queryKey: ['/api/products'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Search products
  const { data: searchData } = useQuery({
    queryKey: ['/api/products/search', searchQuery, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      
      const response = await fetch(`/api/products/search?${params.toString()}`);
      return response.json();
    },
    enabled: searchQuery.length > 0 || selectedCategory !== 'all',
    staleTime: 30 * 1000, // 30 seconds
  });

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest('POST', '/api/orders', orderData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Đặt hàng thành công!",
        description: "Chúng tôi sẽ liên hệ với bạn sớm nhất có thể.",
      });
      clearCart();
      setIsCheckoutModalOpen(false);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi đặt hàng",
        description: "Không thể tạo đơn hàng. Vui lòng thử lại.",
      });
    },
  });

  // Get products to display
  const products = (searchData as any)?.products || (productsData as any)?.products || [];
  const hasError = error || (productsData as any)?.error;

  const handleProductClick = (product: Product) => {
    if (!product.isAvailable) {
      toast({
        variant: "destructive",
        title: "Sản phẩm hết hàng",
        description: "Món ăn này hiện tại đã hết hàng.",
      });
      return;
    }
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleAddToCart = (product: Product, quantity: number, toppings: any[], notes?: string) => {
    addToCart(product, quantity, toppings, notes);
    toast({
      title: "Đã thêm vào giỏ hàng!",
      description: `${product.name} x${quantity}`,
    });
  };

  const handleCheckout = async (formData: any) => {
    const orderData = {
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      customerAddress: formData.customerAddress,
      orderNotes: formData.orderNotes,
      items: cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: item.product.price,
        selectedToppings: item.selectedToppings,
        notes: item.notes,
        totalPrice: item.totalPrice,
      })),
      total: getTotalPrice(),
    };

    await createOrderMutation.mutateAsync(orderData);
  };

  // Floating cart button
  const totalItems = getTotalItems();
  const showFloatingCart = totalItems > 0 && !isCartModalOpen && !isCheckoutModalOpen;

  return (
    <div className="min-h-screen bg-cream">
      <Header 
        cartItemCount={totalItems}
        onCartClick={() => setIsCartModalOpen(true)}
      />

      <SearchAndFilter
        onSearch={setSearchQuery}
        onCategoryChange={setSelectedCategory}
        selectedCategory={selectedCategory}
      />

      <div className="container mx-auto px-4 pb-24">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải menu...</p>
          </div>
        ) : hasError ? (
          <div className="text-center py-12">
            <div className="text-4xl text-gray-300 mb-4">⚠️</div>
            <p className="text-gray-600 mb-4">
              {typeof hasError === 'string' ? hasError : 'Không thể tải menu. Vui lòng thử lại sau.'}
            </p>
            <button 
              onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/products'] })}
              className="bg-primary hover:bg-orange-600 text-white px-6 py-2 rounded-lg"
            >
              Thử lại
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl text-gray-300 mb-4">🔍</div>
            <p className="text-gray-600">Không tìm thấy món ăn nào</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product: Product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => handleProductClick(product)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {showFloatingCart && (
        <div className="fixed bottom-4 right-4 z-40">
          <button 
            onClick={() => setIsCartModalOpen(true)}
            className="bg-primary hover:bg-orange-600 text-white rounded-full w-14 h-14 shadow-lg flex items-center justify-center transition-all transform hover:scale-110"
          >
            <ShoppingCart size={20} />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {totalItems}
            </span>
          </button>
        </div>
      )}

      {/* Modals */}
      <ProductModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setSelectedProduct(null);
        }}
        onAddToCart={handleAddToCart}
      />

      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cartItems={cart}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onCheckout={() => {
          setIsCartModalOpen(false);
          setIsCheckoutModalOpen(true);
        }}
        totalPrice={getTotalPrice()}
      />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartItems={cart}
        totalPrice={getTotalPrice()}
        onSubmit={handleCheckout}
        isLoading={createOrderMutation.isPending}
      />
    </div>
  );
}
