'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Restaurant, MenuItem } from '@/lib/types';
import { useAuth } from '@/lib/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { getRestaurantImage, getFoodImage } from '@/lib/images';
import Image from 'next/image';

type Page = 'home' | 'search' | 'menu' | 'cart' | 'checkout' | 'success' | 'account';

export default function Home() {
  const { user, login, isAuthenticated } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [location, setLocation] = useState('');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cartItems, setCartItems] = useState<MenuItem[]>([]);
  const [totalCost, setTotalCost] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderType, setOrderType] = useState<'Delivery' | 'Pickup'>('Delivery');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'creditcard'>('upi');
  const [upiId, setUpiId] = useState('');
  const [orderId, setOrderId] = useState<number | null>(null);

  const handleLogin = async (name: string, address: string) => {
    try {
      setLoading(true);
      setError('');
      await login(name, address);
      setPage('search');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchRestaurants = async () => {
    if (!location.trim()) {
      setError('Please enter a location');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const result = await api.searchRestaurants(location);
      setRestaurants(result.restaurants);
      if (result.restaurants.length === 0) {
        setError('No restaurants found in this location');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRestaurant = async (restaurant: Restaurant) => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');
      await api.selectRestaurant(user.userId, restaurant.id);
      setSelectedRestaurant(restaurant);
      setPage('menu');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select restaurant');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (item: MenuItem) => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');
      const result = await api.addItemToCart(user.userId, item.code);
      setCartItems(result.cart.items);
      setTotalCost(result.cart.totalCost);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');
      const result = await api.checkout({
        userId: user.userId,
        orderType,
        paymentMethod,
        upiId: paymentMethod === 'upi' ? upiId || `${user.userId}@upi` : undefined,
      });
      setOrderId(result.orderId);
      setPage('success');
      setCartItems([]);
      setTotalCost(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar
        cartItemCount={cartItems.length}
        onNavigate={(nav) => {
          if (nav === 'home') setPage(isAuthenticated ? 'search' : 'home');
          else if (nav === 'cart') setPage('cart');
          else if (nav === 'account') setPage('account');
        }}
      />

      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl animate-fadeIn">
            {error}
          </div>
        )}

        {page === 'home' && <HomePage onGetStarted={() => setPage('account')} />}
        {page === 'account' && <AccountPage onLogin={handleLogin} loading={loading} />}
        {page === 'search' && (
          <SearchPage
            location={location}
            setLocation={setLocation}
            onSearch={handleSearchRestaurants}
            restaurants={restaurants}
            onSelectRestaurant={handleSelectRestaurant}
            loading={loading}
          />
        )}
        {page === 'menu' && selectedRestaurant && (
          <MenuPage
            restaurant={selectedRestaurant}
            cartItems={cartItems}
            totalCost={totalCost}
            onAddToCart={handleAddToCart}
            onViewCart={() => setPage('cart')}
            loading={loading}
          />
        )}
        {page === 'cart' && (
          <CartPage
            cartItems={cartItems}
            totalCost={totalCost}
            restaurant={selectedRestaurant}
            onBackToMenu={() => setPage('menu')}
            onCheckout={() => setPage('checkout')}
          />
        )}
        {page === 'checkout' && (
          <CheckoutPage
            totalCost={totalCost}
            orderType={orderType}
            setOrderType={setOrderType}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            upiId={upiId}
            setUpiId={setUpiId}
            onConfirm={handleCheckout}
            onBack={() => setPage('cart')}
            loading={loading}
          />
        )}
        {page === 'success' && (
          <SuccessPage
            orderId={orderId}
            onNewOrder={() => {
              setPage('search');
              setSelectedRestaurant(null);
              setRestaurants([]);
              setLocation('');
            }}
          />
        )}
      </div>
    </div>
  );
}

function HomePage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="max-w-6xl mx-auto text-center py-20 animate-fadeIn">
      <div className="text-8xl mb-8 animate-bounce">🍕</div>
      <h1 className="text-6xl md:text-7xl font-semibold mb-6 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
        Welcome to Zoto
      </h1>
      <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
        Delicious food from your favorite restaurants, delivered right to your doorstep
      </p>
      <button
        onClick={onGetStarted}
        className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300"
      >
        Get Started →
      </button>

      <div className="grid md:grid-cols-3 gap-8 mt-20">
        {[
          { icon: '🔍', title: 'Discover', desc: 'Find restaurants near you' },
          { icon: '🛒', title: 'Order', desc: 'Easy and quick ordering' },
          { icon: '🚀', title: 'Enjoy', desc: 'Fast delivery to your door' },
        ].map((feature, i) => (
          <div key={i} className="p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div className="text-5xl mb-4">{feature.icon}</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{feature.title}</h3>
            <p className="text-gray-600 dark:text-gray-300">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AccountPage({ onLogin, loading }: { onLogin: (name: string, address: string) => void; loading: boolean }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  if (user) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 animate-fadeIn">
        <h2 className="text-3xl font-semibold mb-6 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          My Account
        </h2>
        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Name</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">{user.name}</p>
          </div>
          <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Address</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">{user.address}</p>
          </div>
          <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">User ID</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">#{user.userId}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 animate-fadeIn">
      <h2 className="text-3xl font-semibold mb-6 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
        Sign In to Zoto
      </h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
            placeholder="Enter your name"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Delivery Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
            placeholder="Enter your address"
          />
        </div>
        <button
          onClick={() => onLogin(name, address)}
          disabled={!name || !address || loading}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105"
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </div>
    </div>
  );
}

function SearchPage({
  location,
  setLocation,
  onSearch,
  restaurants,
  onSelectRestaurant,
  loading,
}: {
  location: string;
  setLocation: (location: string) => void;
  onSearch: () => void;
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
  loading: boolean;
}) {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            Find Restaurants
          </h2>
          {user && <p className="text-sm text-gray-600 dark:text-gray-400">Welcome, <span className="font-semibold">{user.name}</span>!</p>}
        </div>
        <div className="flex gap-4">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && onSearch()}
            className="flex-1 px-6 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400"
            placeholder="Enter location (e.g., Delhi, Kolkata, Rajasthan)"
          />
          <button
            onClick={onSearch}
            disabled={loading}
            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 transition-all hover:scale-105"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {restaurants.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              onClick={() => onSelectRestaurant(restaurant)}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden hover:-translate-y-2"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={getRestaurantImage(restaurant.name)}
                  alt={restaurant.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-2xl font-semibold">{restaurant.name}</h3>
                  <p className="text-sm">📍 {restaurant.location}</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 dark:text-gray-400 mb-4">{restaurant.menu.length} items available</p>
                <button className="w-full bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 text-orange-600 dark:text-orange-400 py-3 rounded-xl font-semibold hover:from-orange-200 hover:to-red-200 dark:hover:from-orange-900/50 dark:hover:to-red-900/50 transition-all">
                  View Menu →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MenuPage({
  restaurant,
  cartItems,
  totalCost,
  onAddToCart,
  onViewCart,
  loading,
}: {
  restaurant: Restaurant;
  cartItems: MenuItem[];
  totalCost: number;
  onAddToCart: (item: MenuItem) => void;
  onViewCart: () => void;
  loading: boolean;
}) {
  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              {restaurant.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">📍 {restaurant.location}</p>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={onViewCart}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
            >
              View Cart ({cartItems.length}) - ₹{totalCost}
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurant.menu.map((item) => (
          <div key={item.code} className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="relative h-48 overflow-hidden">
              <Image
                src={getFoodImage(item.name, item.code)}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{item.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Code: {item.code}</p>
                </div>
                <p className="text-2xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  ₹{item.price}
                </p>
              </div>
              <button
                onClick={() => onAddToCart(item)}
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 transition-all hover:scale-105"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CartPage({
  cartItems,
  totalCost,
  restaurant,
  onBackToMenu,
  onCheckout,
}: {
  cartItems: MenuItem[];
  totalCost: number;
  restaurant: Restaurant | null;
  onBackToMenu: () => void;
  onCheckout: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
        <h2 className="text-3xl font-semibold mb-6 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          Your Cart
        </h2>
        {restaurant && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            From: <span className="font-semibold text-gray-900 dark:text-white">{restaurant.name}</span>
          </p>
        )}

        <div className="space-y-4 mb-6">
          {cartItems.map((item, index) => (
            <div key={`${item.code}-${index}`} className="flex justify-between items-center py-4 px-6 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.code}</p>
              </div>
              <p className="text-xl font-semibold text-orange-600 dark:text-orange-400">₹{item.price}</p>
            </div>
          ))}
        </div>

        <div className="border-t-2 border-gray-200 dark:border-gray-700 pt-6 mb-6">
          <div className="flex justify-between items-center text-2xl font-semibold">
            <span className="text-gray-900 dark:text-white">Total:</span>
            <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">₹{totalCost}</span>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onBackToMenu}
            className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-4 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
          >
            Back to Menu
          </button>
          <button
            onClick={onCheckout}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckoutPage({
  totalCost,
  orderType,
  setOrderType,
  paymentMethod,
  setPaymentMethod,
  upiId,
  setUpiId,
  onConfirm,
  onBack,
  loading,
}: {
  totalCost: number;
  orderType: 'Delivery' | 'Pickup';
  setOrderType: (type: 'Delivery' | 'Pickup') => void;
  paymentMethod: 'upi' | 'creditcard';
  setPaymentMethod: (method: 'upi' | 'creditcard') => void;
  upiId: string;
  setUpiId: (id: string) => void;
  onConfirm: () => void;
  onBack: () => void;
  loading: boolean;
}) {
  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
        <h2 className="text-3xl font-semibold mb-8 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          Checkout
        </h2>

        <div className="mb-8">
          <h3 className="font-semibold mb-4 text-gray-900 dark:text-white text-lg">Order Type</h3>
          <div className="grid grid-cols-2 gap-4">
            {(['Delivery', 'Pickup'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`py-4 rounded-xl font-semibold transition-all ${
                  orderType === type
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-105'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {type === 'Delivery' ? '🚚' : '🏃'} {type}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="font-semibold mb-4 text-gray-900 dark:text-white text-lg">Payment Method</h3>
          <div className="grid grid-cols-2 gap-4">
            {(['upi', 'creditcard'] as const).map((method) => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`py-4 rounded-xl font-semibold transition-all ${
                  paymentMethod === method
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-105'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {method === 'upi' ? '💳 UPI' : '💰 Credit Card'}
              </button>
            ))}
          </div>

          {paymentMethod === 'upi' && (
            <div className="mt-4">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                UPI ID (Optional)
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400"
                placeholder="yourname@upi"
              />
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl mb-8">
          <div className="flex justify-between items-center text-2xl font-semibold">
            <span className="text-gray-900 dark:text-white">Total Amount:</span>
            <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">₹{totalCost}</span>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onBack}
            disabled={loading}
            className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-4 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-all"
          >
            Back
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 transition-all hover:scale-105"
          >
            {loading ? 'Processing...' : 'Confirm & Pay'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessPage({
  orderId,
  onNewOrder,
}: {
  orderId: number | null;
  onNewOrder: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-12 text-center">
        <div className="text-8xl mb-6 animate-bounce">🎉</div>
        <h2 className="text-4xl font-semibold mb-4 bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
          Order Placed Successfully!
        </h2>
        {orderId && (
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Your order ID is: <span className="font-mono font-semibold text-orange-600 dark:text-orange-400">#{orderId}</span>
          </p>
        )}
        <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
          Thank you for ordering with Zoto! Your food will arrive soon.
        </p>
        <button
          onClick={onNewOrder}
          className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
        >
          Place Another Order →
        </button>
      </div>
    </div>
  );
}
