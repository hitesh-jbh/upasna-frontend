import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFilter, FaSort, FaHeart, FaRegHeart, FaStar, FaStarHalf } from "react-icons/fa";
import "../assets/css/category1.css";
import Navbar from "../component/common/Navbar"; // Import Navbar
import Footer from "../component/common/Footer"; // Import Footer

// Product Images (import your actual images here)
import ghee1 from "../assets/image/image8.webp";
import ghee2 from "../assets/image/3.png";
import ghee3 from "../assets/image/111.png";
import ghee4 from "../assets/image/4.png";

const GheeCategory = () => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: "all",
    brand: "all",
    weight: "all"
  });

  const products = [
    {
      id: 1,
      name: "A2 Desi Cow Bilona Ghee",
      image: ghee1,
      price: "₹4,975",
      originalPrice: "₹5,499",
      rating: 5,
      reviews: 128,
      badge: "Bestseller",
      brand: "Upasana",
      weight: "500ml",
      discount: "10% OFF"
    },
    {
      id: 2,
      name: "Upasana Buffalo Bilona Ghee",
      image: ghee2,
      price: "₹2,225",
      originalPrice: "₹2,499",
      rating: 4,
      reviews: 89,
      badge: "New",
      brand: "Upasana",
      weight: "500ml",
      discount: "11% OFF"
    },
    {
      id: 3,
      name: "A2 Desi Cow Ghee - 1 Litre",
      image: ghee3,
      price: "₹8,999",
      originalPrice: "₹9,999",
      rating: 5,
      reviews: 256,
      badge: "Bestseller",
      brand: "Upasana",
      weight: "1L",
      discount: "10% OFF"
    },
    {
      id: 4,
      name: "Organic Buffalo Ghee",
      image: ghee4,
      price: "₹3,499",
      originalPrice: "₹3,999",
      rating: 4,
      reviews: 67,
      badge: "New",
      brand: "Upasana",
      weight: "500ml",
      discount: "12% OFF"
    },
    {
      id: 5,
      name: "Grass-Fed Cow Ghee",
      image: ghee1,
      price: "₹5,499",
      originalPrice: "₹5,999",
      rating: 5,
      reviews: 192,
      badge: "Bestseller",
      brand: "Upasana",
      weight: "500ml",
      discount: "8% OFF"
    },
    {
      id: 6,
      name: "Desi Gir Cow Ghee",
      image: ghee2,
      price: "₹6,499",
      originalPrice: "₹7,499",
      rating: 4,
      reviews: 45,
      badge: "New",
      brand: "Upasana",
      weight: "1L",
      discount: "13% OFF"
    }
  ];

  const handleBuyNow = (product) => {
    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingProductIndex = existingCart.findIndex(item => item.id === product.id);
    
    if (existingProductIndex !== -1) {
      existingCart[existingProductIndex].quantity += 1;
    } else {
      existingCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        quantity: 1
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(existingCart));
    alert(`${product.name} added to cart!`);
    navigate('/cart');
  };

  const toggleWishlist = (productId) => {
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter(id => id !== productId));
    } else {
      setWishlist([...wishlist, productId]);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="star-filled" />);
      } else if (i - 0.5 === rating) {
        stars.push(<FaStarHalf key={i} className="star-half" />);
      } else {
        stars.push(<FaStar key={i} className="star-empty" />);
      }
    }
    return stars;
  };

  return (
    <>
      <Navbar />
      <div className="category-page">
        {/* Header */}
        <div className="category-header">
          <h1>Pure Desi Ghee</h1>
          <p>Handcrafted using traditional Bilona method • 100% Pure • No Preservatives</p>
        </div>

        {/* Filter Bar */}
        <div className="category-filter-bar">
          <div className="filter-left">
            <button 
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter /> Filters
            </button>
            <select 
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Sort by: Popular</option>
              <option value="newest">Sort by: Newest</option>
              <option value="price-low">Sort by: Price: Low to High</option>
              <option value="price-high">Sort by: Price: High to Low</option>
              <option value="rating">Sort by: Top Rated</option>
            </select>
          </div>
          <div className="filter-right">
            <span className="product-count">{products.length} Products</span>
          </div>
        </div>

        <div className="category-container">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="filters-sidebar">
              <h3>Filters</h3>
              
              <div className="filter-section">
                <h4>Price Range</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="all"
                      checked={filters.priceRange === "all"}
                      onChange={() => setFilters({...filters, priceRange: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="under2000"
                      onChange={() => setFilters({...filters, priceRange: "under2000"})}
                    /> Under ₹2,000
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="2000-4000"
                      onChange={() => setFilters({...filters, priceRange: "2000-4000"})}
                    /> ₹2,000 - ₹4,000
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="4000-6000"
                      onChange={() => setFilters({...filters, priceRange: "4000-6000"})}
                    /> ₹4,000 - ₹6,000
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="above6000"
                      onChange={() => setFilters({...filters, priceRange: "above6000"})}
                    /> Above ₹6,000
                  </label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Weight</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="weight" 
                      value="all"
                      checked={filters.weight === "all"}
                      onChange={() => setFilters({...filters, weight: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="weight" 
                      value="500ml"
                      onChange={() => setFilters({...filters, weight: "500ml"})}
                    /> 500 ml
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="weight" 
                      value="1L"
                      onChange={() => setFilters({...filters, weight: "1L"})}
                    /> 1 Litre
                  </label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Brand</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="brand" 
                      value="all"
                      checked={filters.brand === "all"}
                      onChange={() => setFilters({...filters, brand: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="brand" 
                      value="upasana"
                      onChange={() => setFilters({...filters, brand: "upasana"})}
                    /> Upasana
                  </label>
                </div>
              </div>

              <button 
                className="clear-filters"
                onClick={() => setFilters({priceRange: "all", brand: "all", weight: "all"})}
              >
                Clear All Filters
              </button>
            </div>
          )}

          {/* Products Grid */}
          <div className={`products-grid ${showFilters ? 'with-filters' : ''}`}>
            {products.map(product => (
              <div key={product.id} className="category-product-card">
                <div className="product-image-wrapper">
                  <span className={`product-badge ${product.badge === "Bestseller" ? "bestseller" : "new"}`}>
                    {product.badge}
                  </span>
                  <button 
                    className="wishlist-btn"
                    onClick={() => toggleWishlist(product.id)}
                  >
                    {wishlist.includes(product.id) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  <img src={product.image} alt={product.name} />
               
                </div>
                
                <div className="product-info">
                  <h3>{product.name}</h3>
                  
                  <div className="rating">
                    <span className="stars">{renderStars(product.rating)}</span>
                    <span className="reviews">({product.reviews})</span>
                  </div>

                  <div className="price-section">
                    <span className="current-price">{product.price}</span>
                    <span className="original-price">{product.originalPrice}</span>
                  </div>

                  <div className="product-meta">
                    <span className="weight">{product.weight}</span>
                    <span className="brand">{product.brand}</span>
                  </div>

                  <button 
                    className="buy-now-btn"
                    onClick={() => handleBuyNow(product)}
                  >
                    BUY NOW
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default GheeCategory;