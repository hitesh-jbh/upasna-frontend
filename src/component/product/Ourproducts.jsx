import React, { useEffect, useState } from "react";
import "../../assets/css/trendingproduct.css";

// Import ALL images
import image7 from "../../assets/image/image8.webp";
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image16.jpg";
import image10 from "../../assets/image/image3.png";

import axios from "../api/axiosinstance";

// StarRating component
const StarRating = ({ rating }) => {
  const stars = Array(5).fill(0).map((_, i) => (
    <span key={i} className={`trending-product-star ${i < rating ? "filled" : ""}`}>★</span>
  ));
  return (
    <div className="trending-product-rating">
      {stars}
      <span className="trending-product-rating-count">({Math.floor(Math.random() * 200) + 50})</span>
    </div>
  );
};

const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ALL original images
  const allImages = [image7, image8, image9, image10];

  // Original products with their images
  const originalProducts = [
    { id: 1, image: image7, name: "A2 Desi Cow Bilona Ghee", price: "₹4,975.00", originalPrice: "₹5,499.00", badge: "Bestseller", rating: 5 },
    { id: 2, image: image8, name: "Upasana Buffalo Bilona Ghee", price: "₹2,225.00", originalPrice: "₹2,499.00", badge: "New", rating: 4 },
    { id: 3, image: image9, name: "UPASANA Olive Oil", price: "₹1,225.00", originalPrice: "₹1,399.00", badge: "Bestseller", rating: 5 },
    { id: 4, image: image10, name: "UPASANA Cold Pressed Oil", price: "₹1,225.00", originalPrice: "₹1,399.00", badge: "New", rating: 4 },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/product');
      
      let apiProducts = [];

      // Extract products from response
      if (response.data) {
        if (Array.isArray(response.data)) {
          apiProducts = response.data;
        } else if (response.data.products && Array.isArray(response.data.products)) {
          apiProducts = response.data.products;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          apiProducts = response.data.data;
        }
      }

      console.log('API Products:', apiProducts);

      if (apiProducts.length > 0) {
        // Create array of 4 products by repeating API products if needed
        const combinedProducts = [];
        
        for (let i = 0; i < 4; i++) {
          // Calculate which API product to use (循环使用API产品)
          const apiIndex = i % apiProducts.length;
          const apiProduct = apiProducts[apiIndex];
          
          combinedProducts.push({
            id: `${apiProduct.id || apiProduct._id || i}-${i}`,
            // USE OUR IMAGES based on position
            image: allImages[i],
            name: apiProduct.name || apiProduct.title || `Product ${i + 1}`,
            price: formatPrice(apiProduct.price || apiProduct.salePrice || "₹1,225.00"),
            originalPrice: formatPrice(apiProduct.originalPrice || apiProduct.regularPrice || apiProduct.mrp || "₹1,399.00"),
            badge: getBadge(apiProduct, i),
            rating: apiProduct.rating || (i % 2 === 0 ? 5 : 4)
          });
        }
        
        console.log('Combined Products (all 4):', combinedProducts);
        setProducts(combinedProducts);
      } else {
        // If no API products, use original products
        setProducts(originalProducts);
      }
    } catch (error) {
      console.log('Using original products');
      setProducts(originalProducts);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to determine badge
  const getBadge = (product, index) => {
    if (product?.badge) return product.badge;
    if (product?.isBestseller) return "Bestseller";
    if (product?.isNew) return "New";
    return index % 2 === 0 ? "Bestseller" : "New";
  };

  // Format price function
  const formatPrice = (price) => {
    if (!price) return "₹0";
    if (typeof price === 'string' && price.startsWith('₹')) return price;
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "₹0";
    return `₹${numPrice.toFixed(2)}`;
  };

  // Original formatPrice function
  const formatPriceDisplay = (price) => price.replace(/\.00$/, "");

  // Show loading state
  if (loading) {
    return (
      <section className="trending-product-section">
        <div className="trending-product-header">
          <h2 className="trending-product-title">
            <span className="trending-product-highlight">TRENDING</span> PRODUCTS
          </h2>
          <p className="trending-product-subtitle">Most popular picks this week</p>
        </div>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading-spinner"></div>
        </div>
      </section>
    );
  }

  // EXACT original JSX
  return (
    <section className="trending-product-section">
      <div className="trending-product-header">
        <h2 className="trending-product-title">
          <span className="trending-product-highlight">TRENDING</span> PRODUCTS
        </h2>
        <p className="trending-product-subtitle">Most popular picks this week</p>
      </div>

      <div className="trending-product-grid">
        {products.map((item) => (
          <div key={item.id} className="trending-product-card">
            <div className="trending-product-image-wrapper">
              <span className={`trending-product-badge ${item.badge === "Bestseller" ? "bestseller" : "new"}`}>
                {item.badge}
              </span>
              <a href="/photospage" style={{ display: 'block' }}>
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="trending-product-image" 
                />
              </a>
            </div>
            <div className="trending-product-content">
              <h4 className="trending-product-name">{item.name}</h4>
              <StarRating rating={item.rating} />
              <div className="trending-product-price-wrapper">
                <span className="trending-product-original-price">{formatPriceDisplay(item.originalPrice)}</span>
                <span className="trending-product-discounted-price">{formatPriceDisplay(item.price)}</span>
              </div>
              <button className="trending-product-buy-btn">BUY NOW</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrendingProducts;