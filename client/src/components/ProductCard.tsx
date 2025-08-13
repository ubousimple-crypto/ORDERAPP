import { Plus } from 'lucide-react';
import { formatPrice } from '@/lib/formatters';
import type { Product } from '@shared/schema';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <div 
      className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <img 
        src={product.image || 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300'} 
        alt={product.name}
        className="w-full h-32 object-cover"
        loading="lazy"
      />
      <div className="p-3">
        <h3 className="font-semibold text-darkbrown text-sm mb-1 line-clamp-2 leading-tight">
          {product.name}
        </h3>
        <p className="text-primary font-bold text-lg">
          {formatPrice(product.price)}
        </p>
        {!product.isAvailable && (
          <p className="text-red-500 text-xs mt-1">Hết hàng</p>
        )}
        <button 
          className="w-full mt-3 bg-primary hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          disabled={!product.isAvailable}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          <Plus size={16} className="inline mr-1" />
          {product.isAvailable ? 'Thêm' : 'Hết hàng'}
        </button>
      </div>
    </div>
  );
}
