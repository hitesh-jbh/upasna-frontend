// CartPage.jsx - Complete with API Integration
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaTimes } from "react-icons/fa";
import "../../assets/css/cart.css";
import axios from "../api/axiosinstance";

// Import product images (for fallback)
import image7 from "../../assets/image/image8.webp";
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image16.jpg";
import image10 from "../../assets/image/image3.png";

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  // Get auth token
  const getToken = () => {
    return localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  };

  // Fetch cart items from API
  const fetchCart = async () => {
    try {
      setLoading(true);
      const token = getToken();
      
      const config = token ? {
        headers: { 'Authorization': `Bearer ${token}` }
      } : {};

      console.log('Fetching cart...');
      const response = await axios.get('/cart/', config);
      console.log('Cart API Response:', response.data);

      if (response.data && response.data.items) {
        // Map API response to your cart structure
        const mappedItems = response.data.items.map(item => ({
          id: item.productId || item.id,
          image: getProductImage(item.productId || item.id),
          name: item.name || item.productName,
          price: item.price || 0,
          quantity: item.quantity || 1,
          packSize: item.packSize || getDefaultPackSize(item.productId),
          stock: item.stock || 10
        }));
        setCartItems(mappedItems);
        setError(null);
      } else if (Array.isArray(response.data)) {
        const mappedItems = response.data.map(item => ({
          id: item.productId || item.id,
          image: getProductImage(item.productId || item.id),
          name: item.name || item.productName,
          price: item.price || 0,
          quantity: item.quantity || 1,
          packSize: item.packSize || getDefaultPackSize(item.productId),
          stock: item.stock || 10
        }));
        setCartItems(mappedItems);
        setError(null);
      } else {
        // If no cart data, try to load from localStorage
        loadFromLocalStorage();
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      
      if (err.response?.status === 401) {
        setError('Please login to view your cart');
      } else if (err.response?.status === 404) {
        setError('Cart not found');
      } else {
        setError('Failed to load cart');
      }
      
      // Fallback to localStorage
      loadFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  // Load cart from localStorage (fallback)
  const loadFromLocalStorage = () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        const mappedItems = parsedCart.map(item => ({
          ...item,
          image: getProductImage(item.id),
          packSize: item.packSize || getDefaultPackSize(item.id)
        }));
        setCartItems(mappedItems);
      } else {
        // If no cart in localStorage, use demo items
        setCartItems(getDemoCartItems());
      }
    } catch (err) {
      console.error('Error loading from localStorage:', err);
      setCartItems(getDemoCartItems());
    }
  };

  // Get product image based on product ID
  const getProductImage = (productId) => {
    const imageMap = {
      1: image7,
      2: image8,
      3: image9,
      4: image10,
      default: image7
    };
    return imageMap[productId] || imageMap.default;
  };

  // Get default pack size based on product ID
  const getDefaultPackSize = (productId) => {
    const sizeMap = {
      1: "500g",
      2: "250g",
      3: "1kg",
      4: "500ml",
      default: "500g"
    };
    return sizeMap[productId] || sizeMap.default;
  };

  // Demo cart items for fallback
  const getDemoCartItems = () => {
    return [
      {
        id: 1,
        image: image7,
        name: "A2 Desi Cow Bilona Ghee",
        price: 4975,
        quantity: 1,
        packSize: "500g",
        stock: 10
      },
      {
        id: 2,
        image: image8,
        name: "Upasana Buffalo Bilona Ghee",
        price: 2225,
        quantity: 2,
        packSize: "250g",
        stock: 15
      },
      {
        id: 3,
        image: image9,
        name: "UPASANA Olive Oil",
        price: 1225,
        quantity: 1,
        packSize: "1kg",
        stock: 8
      }
    ];
  };

  // Load cart on component mount
  useEffect(() => {
    fetchCart();
  }, []);

  // Update quantity in API
  const updateQuantityInAPI = async (productId, newQuantity) => {
    try {
      const token = getToken();
      if (!token) {
        // If no token, just update locally
        return true;
      }

      const response = await axios.put(`/cart/${productId}`, {
        quantity: newQuantity
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.status === 200 || response.status === 204;
    } catch (err) {
      console.error('Error updating quantity:', err);
      return false;
    }
  };

  // Update quantity
  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity < 1) return;
    
    const item = cartItems.find(item => item.id === id);
    if (item && newQuantity > item.stock) {
      alert(`Only ${item.stock} items available in stock`);
      return;
    }

    setUpdating(true);
    
    // Optimistically update UI
    setCartItems(prev =>
      prev.map(item => (item.id === id ? { ...item, quantity: newQuantity } : item))
    );

    // Update API
    const success = await updateQuantityInAPI(id, newQuantity);
    
    if (!success) {
      // Revert if API fails
      setCartItems(prev =>
        prev.map(item => (item.id === id ? { ...item, quantity: item.quantity } : item))
      );
      alert('Failed to update quantity. Please try again.');
    }

    setUpdating(false);
  };

  // Remove item from API
  const removeItemFromAPI = async (productId) => {
    try {
      const token = getToken();
      if (!token) {
        return true;
      }

      const response = await axios.delete(`/cart/${productId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.status === 200 || response.status === 204;
    } catch (err) {
      console.error('Error removing item:', err);
      return false;
    }
  };

  // Remove item
  const removeItem = async (id) => {
    setUpdating(true);
    
    // Store item for potential revert
    const removedItem = cartItems.find(item => item.id === id);
    
    // Optimistically update UI
    setCartItems(prev => prev.filter(item => item.id !== id));

    // Update API
    const success = await removeItemFromAPI(id);
    
    if (!success) {
      // Revert if API fails
      setCartItems(prev => [...prev, removedItem]);
      alert('Failed to remove item. Please try again.');
    }

    // Update localStorage
    updateLocalStorage();

    setUpdating(false);
  };

  // Add item to cart (for use from product pages)
  const addToCart = async (productId, quantity = 1) => {
    try {
      const token = getToken();
      
      const payload = {
        productId,
        quantity
      };

      const config = token ? {
        headers: { 'Authorization': `Bearer ${token}` }
      } : {};

      const response = await axios.post('/cart/add', payload, config);
      
      if (response.status === 200 || response.status === 201) {
        // Refresh cart
        await fetchCart();
        alert('Item added to cart successfully!');
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
      
      if (err.response?.status === 401) {
        // If unauthorized, save to localStorage
        saveToLocalStorage(productId, quantity);
      } else {
        alert('Failed to add item to cart');
      }
    }
  };

  // Save to localStorage (fallback)
  const saveToLocalStorage = (productId, quantity) => {
    try {
      const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
      const existingItem = existingCart.find(item => item.id === productId);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        existingCart.push({
          id: productId,
          quantity: quantity,
          name: `Product ${productId}`,
          price: 0,
          image: getProductImage(productId)
        });
      }
      
      localStorage.setItem('cart', JSON.stringify(existingCart));
      alert('Item added to cart (Saved locally)');
    } catch (err) {
      console.error('Error saving to localStorage:', err);
    }
  };

  // Update localStorage with current cart
  const updateLocalStorage = () => {
    try {
      const cartForStorage = cartItems.map(({ id, quantity, name, price, image }) => ({
        id, quantity, name, price, image
      }));
      localStorage.setItem('cart', JSON.stringify(cartForStorage));
    } catch (err) {
      console.error('Error updating localStorage:', err);
    }
  };

  // Update localStorage whenever cart changes
  useEffect(() => {
    if (!loading) {
      updateLocalStorage();
    }
  }, [cartItems, loading]);

  // Close cart page
  const handleClose = () => {
    navigate(-1);
  };

  // Proceed to checkout
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 1000 ? 0 : 99;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  // Loading state
  if (loading) {
    return (
      <section className="cart-section">
        <div className="cart-container">
          <button className="cart-close-btn" onClick={handleClose}>
            <FaTimes />
          </button>
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your cart...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-section">
      <div className="cart-container">
        {/* Close Button */}
        <button className="cart-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>

        <h1 className="cart-title">Shopping Cart</h1>

        {/* Error Message */}
        {error && (
          <div className="cart-error">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="cart-error-close">
              ×
            </button>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-cart-icon">🛒</div>
            <p>Your cart is empty</p>
            <a href="/product" className="cart-continue-btn">Continue Shopping</a>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Left Column: Cart Items */}
            <div className="cart-items-column">
              <div className="cart-items">
                {cartItems.map((item, index) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-number">
                      <span className="item-circle">{index + 1}</span>
                    </div>
                    <div className="cart-item-image">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = image7;
                        }}
                      />
                    </div>
                    <div className="cart-item-details">
                      <h3 className="cart-item-name">{item.name}</h3>
                      <p className="cart-item-pack">Pack: {item.packSize}</p>
                      <div className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</div>
                      {item.stock && item.stock < 5 && (
                        <p className="stock-warning">Only {item.stock} left!</p>
                      )}
                    </div>
                    <div className="cart-item-quantity">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="cart-qty-btn"
                        disabled={updating}
                      >
                        −
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="cart-qty-btn"
                        disabled={updating || item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item-total">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="cart-item-remove"
                      disabled={updating}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              
              {/* Continue Shopping link */}
              <div className="cart-continue-row">
                <a href="/product" className="cart-continue-shopping">
                  ← Continue Shopping
                </a>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="cart-summary">
              <h2 className="cart-summary-title">Order Summary</h2>
              
              <div className="cart-summary-row">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="cart-summary-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
              </div>
              
              <div className="cart-summary-row">
                <span>Tax (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              
              <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>

              {subtotal < 1000 && (
                <p className="shipping-note">
                  Add ₹{(1000 - subtotal).toFixed(2)} more for free shipping
                </p>
              )}

              <button 
                className="cart-checkout-btn" 
                onClick={handleCheckout}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Proceed to Checkout'}
              </button>

              {/* API Status Indicator */}
              <div className="api-status">
                <span className={`status-dot ${getToken() ? 'online' : 'offline'}`}></span>
                <span>{getToken() ? 'API Connected' : 'Local Mode'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;