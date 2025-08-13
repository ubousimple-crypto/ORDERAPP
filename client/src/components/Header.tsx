import { ShoppingCart, Home } from 'lucide-react';

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
}

export default function Header({ cartItemCount, onCartClick }: HeaderProps) {
  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm border-b border-orange-100">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <Home className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-darkbrown">Cơm Nhà</h1>
              <p className="text-xs text-gray-600">Món ngon miền Tây</p>
            </div>
          </div>
          <button 
            onClick={onCartClick}
            className="relative bg-primary hover:bg-orange-600 text-white p-2 rounded-lg transition-colors"
          >
            <ShoppingCart size={20} />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
