// Products.jsx - Fixed Product Addition
import React, { useState, useEffect, useRef } from 'react';
import { 
  FiPackage, 
  FiDollarSign, 
  FiAlertCircle, 
  FiXCircle,
  FiSearch,
  FiGrid,
  FiList,
  FiDownload,
  FiPlus,
  FiEdit2,
  FiX,
  FiSave,
  FiTrash2,
  FiImage,
  FiUpload,
  FiCamera,
  FiRefreshCw
} from 'react-icons/fi';
import './Products.css';
import axios from '../api/axiosinstance';

const Products = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [productForImage, setProductForImage] = useState(null);
  const [modalMode, setModalMode] = useState('');
  const [currentProduct, setCurrentProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [productImages, setProductImages] = useState({});
  const [imageToDelete, setImageToDelete] = useState(null);
  const [showImageDeleteModal, setShowImageDeleteModal] = useState(false);
  const [apiCategories, setApiCategories] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Define fallback products FIRST before using them
  const fallbackProducts = [
    { 
      id: 'PROD-001', 
      name: 'A2 Desi Cow Bilona Ghee', 
      category: 'Ghee', 
      price: 5999,
      stock: 45, 
      status: 'In Stock',
      description: 'Pure A2 Desi Cow Ghee made using traditional Bilona method.',
      thumbnailUrl: null,
      apiData: false
    },
    { 
      id: 'PROD-002', 
      name: 'Upasana Buffalo Bilona Ghee', 
      category: 'Ghee', 
      price: 2999,
      stock: 12, 
      status: 'Low Stock',
      description: 'Premium Buffalo Bilona Ghee with rich aroma.',
      thumbnailUrl: null,
      apiData: false
    },
    { 
      id: 'PROD-003', 
      name: 'UPASANA Olive Oil', 
      category: 'Oils', 
      price: 1499,
      stock: 38, 
      status: 'In Stock',
      description: 'Extra virgin olive oil, cold-pressed.',
      thumbnailUrl: null,
      apiData: false
    },
    { 
      id: 'PROD-004', 
      name: 'Cold Pressed Coconut Oil', 
      category: 'Oils', 
      price: 999,
      stock: 8, 
      status: 'Low Stock',
      description: 'Pure cold-pressed coconut oil.',
      thumbnailUrl: null,
      apiData: false
    }
  ];

  // Status options
  const statuses = ['All Status', 'In Stock', 'Low Stock', 'Out of Stock'];
  const rowsOptions = [10, 25, 50, 100];

  const getStockStatus = (stock) => {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return 'Low Stock';
    return 'In Stock';
  };

  // Fetch products from API based on category
  const fetchProductsFromAPI = async (category = 'all') => {
    try {
      setRefreshing(true);
      console.log(`Fetching products from API with category: ${category}`);
      
      const response = await axios.get('/product/');
      console.log('API Response:', response.data);
      
      if (response.data.success && response.data.products) {
        const apiProducts = response.data.products;
        
        // Extract unique categories from API
        const uniqueCategories = [...new Set(apiProducts.map(p => p.category).filter(Boolean))];
        setApiCategories(uniqueCategories);
        
        // Filter by category if specific category selected
        let filteredApiProducts = apiProducts;
        if (category !== 'all') {
          filteredApiProducts = apiProducts.filter(p => 
            p.category && p.category.toLowerCase() === category.toLowerCase()
          );
        }
        
        // Map API products to your format
        const mappedProducts = filteredApiProducts.map((product, index) => ({
          id: product.id || `API-${Date.now()}-${index}`,
          name: product.name || 'Unnamed Product',
          category: product.category || 'Uncategorized',
          price: parseFloat(product.price) || 0,
          stock: parseInt(product.stock) || 0,
          status: getStockStatus(parseInt(product.stock) || 0),
          description: product.description || '',
          apiData: true,
          thumbnailUrl: product.thumbnailUrl || null
        }));
        
        return mappedProducts;
      }
      return [];
    } catch (error) {
      console.error('Error fetching from API:', error);
      throw error;
    } finally {
      setRefreshing(false);
    }
  };

  // Load products when category changes
  useEffect(() => {
    const loadProductsByCategory = async () => {
      setLoading(true);
      setApiError(null);
      
      try {
        // Fetch from API with current category filter
        const apiProducts = await fetchProductsFromAPI(categoryFilter);
        
        if (apiProducts.length > 0) {
          setProducts(apiProducts);
          
          // Fetch images for API products
          apiProducts.forEach(product => {
            if (product.id && !product.id.toString().startsWith('PROD-')) {
              fetchProductImages(product.id);
            }
          });
        } else {
          // If no API products for this category, use filtered fallback
          const filteredFallback = categoryFilter === 'all' 
            ? fallbackProducts 
            : fallbackProducts.filter(p => 
                p.category.toLowerCase() === categoryFilter.toLowerCase()
              );
          
          setProducts(filteredFallback);
          
          setApiError(filteredFallback.length > 0 ? 'Using demo data (API returned no products)' : 'No products found');
        }
      } catch (error) {
        console.error('Error loading products:', error);
        
        // Fallback to filtered demo data
        const filteredFallback = categoryFilter === 'all' 
          ? fallbackProducts 
          : fallbackProducts.filter(p => 
              p.category.toLowerCase() === categoryFilter.toLowerCase()
            );
        
        setProducts(filteredFallback);
        setApiError('Using demo data (API connection failed)');
      } finally {
        setLoading(false);
      }
    };

    loadProductsByCategory();
  }, [categoryFilter]);

  // Initial load for categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await axios.get('/product/');
        if (response.data.success && response.data.products) {
          const uniqueCategories = [...new Set(response.data.products.map(p => p.category).filter(Boolean))];
          setApiCategories(uniqueCategories);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    
    loadCategories();
  }, []);

  // Fetch product images
  const fetchProductImages = async (productId) => {
    try {
      console.log(`Fetching images for product ${productId}`);
      const response = await axios.get(`/product/${productId}/images`);
      
      if (response.data && response.data.images) {
        setProductImages(prev => ({
          ...prev,
          [productId]: response.data.images
        }));
      } else if (response.data && Array.isArray(response.data)) {
        setProductImages(prev => ({
          ...prev,
          [productId]: response.data
        }));
      }
    } catch (error) {
      console.log(`No images for product ${productId}`);
    }
  };

  // Upload product image
  const uploadProductImage = async (productId, file) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await axios.post(`/product/${productId}/images`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data && response.data.image) {
        await fetchProductImages(productId);
        alert('Image uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      
      // Demo mode - add fake image
      const fakeImageUrl = URL.createObjectURL(file);
      const newImage = { 
        id: `img_${Date.now()}`, 
        url: fakeImageUrl,
        isPrimary: !productImages[productId] || productImages[productId].length === 0 
      };
      
      setProductImages(prev => ({
        ...prev,
        [productId]: [...(prev[productId] || []), newImage]
      }));
      
      alert('Image uploaded (demo mode)');
    } finally {
      setUploadingImage(false);
    }
  };

  // Delete product image
  const deleteProductImage = async () => {
    if (!imageToDelete) return;
    
    setDeleting(true);
    try {
      const { productId, imageId } = imageToDelete;
      
      try {
        await axios.delete(`/product/${productId}/images/${imageId}`);
      } catch (err) {
        console.log(`Image delete API failed:`, err.message);
      }

      // Update local state regardless of API success
      const updatedImages = (productImages[productId] || []).filter(img => img.id !== imageId);
      setProductImages(prev => ({
        ...prev,
        [productId]: updatedImages
      }));
      
      alert('Image deleted');
      
      setShowImageDeleteModal(false);
      setImageToDelete(null);
    } catch (error) {
      console.error('Error in delete process:', error);
      alert('Error deleting image');
    } finally {
      setDeleting(false);
    }
  };

  // Open image delete confirmation
  const openImageDeleteModal = (productId, imageId) => {
    setImageToDelete({ productId, imageId });
    setShowImageDeleteModal(true);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Get primary image for a product
  const getPrimaryImage = (productId) => {
    const images = productImages[productId] || [];
    return images.find(img => img.isPrimary) || images[0];
  };

  // Filter products based on search and status
  const filteredProducts = products.filter(product => {
    const matchesSearch = searchTerm === '' || 
      (product.name && product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (product.id && product.id.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || 
      (product.status && product.status.toLowerCase().includes(statusFilter.toLowerCase().replace(' ', '-')));
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + rowsPerPage);

  // Stats
  const totalProducts = products.length;
  const totalValue = products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);
  const outOfStock = products.filter(p => p.status === 'Out of Stock').length;
  const lowStock = products.filter(p => p.status === 'Low Stock').length;

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedProducts(paginatedProducts.map(p => p.id));
    } else {
      setSelectedProducts([]);
    }
  };

  const handleSelectProduct = (productId) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter(id => id !== productId));
    } else {
      setSelectedProducts([...selectedProducts, productId]);
    }
  };

  // Open image management modal
  const openImageModal = (product) => {
    setProductForImage(product);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
    setProductForImage(null);
  };

  // Delete single product
  const openDeleteModal = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
  };

  const deleteProduct = async () => {
    if (!productToDelete) return;
    
    setDeleting(true);
    try {
      // Try API delete if it's an API product
      if (productToDelete.apiData) {
        try {
          await axios.delete(`/product/${productToDelete.id}`);
        } catch (err) {
          console.log(`API delete failed:`, err.message);
        }
      }

      // Update local state
      const updatedProducts = products.filter(p => p.id !== productToDelete.id);
      setProducts(updatedProducts);
      
      if (selectedProducts.includes(productToDelete.id)) {
        setSelectedProducts(selectedProducts.filter(id => id !== productToDelete.id));
      }
      
      // Clean up images
      const newProductImages = { ...productImages };
      delete newProductImages[productToDelete.id];
      setProductImages(newProductImages);
      
      alert('Product deleted');
      closeDeleteModal();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product');
    } finally {
      setDeleting(false);
    }
  };

  // Bulk delete
  const deleteSelectedProducts = async () => {
    if (selectedProducts.length === 0) return;
    
    if (window.confirm(`Delete ${selectedProducts.length} selected products?`)) {
      setDeleting(true);
      try {
        // Try API deletes for API products
        const apiProducts = products.filter(p => selectedProducts.includes(p.id) && p.apiData);
        
        for (const product of apiProducts) {
          try {
            await axios.delete(`/product/${product.id}`);
          } catch (err) {
            console.log(`Bulk delete failed for ${product.id}:`, err.message);
          }
        }

        // Update local state
        const remainingProducts = products.filter(p => !selectedProducts.includes(p.id));
        setProducts(remainingProducts);
        
        // Clean up images
        const newProductImages = { ...productImages };
        selectedProducts.forEach(id => {
          delete newProductImages[id];
        });
        setProductImages(newProductImages);
        
        setSelectedProducts([]);
        alert(`${selectedProducts.length} products deleted`);
      } catch (error) {
        console.error('Error in bulk delete:', error);
        alert('Error deleting products');
      } finally {
        setDeleting(false);
      }
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setCurrentProduct(null);
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setModalMode('edit');
    setCurrentProduct({
      ...product,
      price: product.price
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalMode('');
    setCurrentProduct(null);
  };

  // FIXED: Updated saveProduct function to properly handle API integration
  const saveProduct = async (productData, imageFile = null) => {
    setSaving(true);
    try {
      let savedProduct;
      
      if (modalMode === 'add') {
        // Try to save to API first
        try {
          const apiProductData = {
            name: productData.name,
            category: productData.category,
            price: Number(productData.price),
            stock: Number(productData.stock),
            description: productData.description || ''
          };

          console.log('Sending to API:', apiProductData);
          
          const response = await axios.post('/product/', apiProductData);
          console.log('API Response:', response.data);
          
          if (response.data.success && response.data.product) {
            // Product saved successfully to API
            savedProduct = {
              id: response.data.product.id,
              name: response.data.product.name,
              category: response.data.product.category,
              price: Number(response.data.product.price),
              stock: Number(response.data.product.stock),
              status: getStockStatus(Number(response.data.product.stock)),
              description: response.data.product.description || '',
              apiData: true
            };
          } else {
            throw new Error('Failed to save to API');
          }
        } catch (apiError) {
          console.error('API save failed, using local fallback:', apiError);
          
          // Fallback to local save if API fails
          savedProduct = {
            id: `PROD-${String(products.length + 1).padStart(3, '0')}`,
            name: productData.name,
            category: productData.category,
            price: Number(productData.price),
            stock: Number(productData.stock),
            status: getStockStatus(productData.stock),
            description: productData.description || '',
            apiData: false
          };
        }
        
        // Update local state with the saved product
        setProducts(prevProducts => [...prevProducts, savedProduct]);
        
        // If image was uploaded, handle it
        if (imageFile) {
          if (savedProduct.apiData) {
            // Upload to API if product is in API
            await uploadProductImage(savedProduct.id, imageFile);
          } else {
            // Local fallback for image
            const fakeImageUrl = URL.createObjectURL(imageFile);
            const newImage = { 
              id: `img_${Date.now()}`, 
              url: fakeImageUrl,
              isPrimary: true 
            };
            
            setProductImages(prev => ({
              ...prev,
              [savedProduct.id]: [newImage]
            }));
          }
        }
        
        alert('Product added successfully!');
      } else {
        // Edit mode
        try {
          if (currentProduct.apiData) {
            // Update via API
            const apiProductData = {
              name: productData.name,
              category: productData.category,
              price: Number(productData.price),
              stock: Number(productData.stock),
              description: productData.description || ''
            };

            await axios.put(`/product/${currentProduct.id}`, apiProductData);
          }
        } catch (apiError) {
          console.error('API update failed, using local update:', apiError);
        }

        // Update local state
        const updatedProducts = products.map(p => 
          p.id === currentProduct.id ? {
            ...p,
            name: productData.name,
            category: productData.category,
            price: Number(productData.price),
            stock: Number(productData.stock),
            status: getStockStatus(productData.stock),
            description: productData.description
          } : p
        );
        
        setProducts(updatedProducts);
        
        // If new image uploaded in edit mode
        if (imageFile) {
          if (currentProduct.apiData) {
            await uploadProductImage(currentProduct.id, imageFile);
          } else {
            const fakeImageUrl = URL.createObjectURL(imageFile);
            const newImage = { 
              id: `img_${Date.now()}`, 
              url: fakeImageUrl,
              isPrimary: true 
            };
            
            setProductImages(prev => ({
              ...prev,
              [currentProduct.id]: [...(prev[currentProduct.id] || []), newImage]
            }));
          }
        }
        
        alert('Product updated successfully!');
      }
      
      closeModal();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product: ' + (error.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const exportProducts = () => {
    try {
      const data = products.map(p => ({
        ID: p.id,
        Name: p.name,
        Category: p.category,
        Price: `₹${p.price}`,
        Stock: p.stock,
        Status: p.status
      }));
      
      const csv = [
        Object.keys(data[0]).join(','),
        ...data.map(row => Object.values(row).join(','))
      ].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting products:', error);
      alert('Error exporting products');
    }
  };

  // Manual refresh
  const refreshProducts = async () => {
    setLoading(true);
    try {
      const apiProducts = await fetchProductsFromAPI(categoryFilter);
      if (apiProducts.length > 0) {
        setProducts(apiProducts);
        setApiError(null);
      } else {
        const filteredFallback = categoryFilter === 'all' 
          ? fallbackProducts 
          : fallbackProducts.filter(p => 
              p.category.toLowerCase() === categoryFilter.toLowerCase()
            );
        setProducts(filteredFallback);
      }
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="products-dashboard">
        <div className="products-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading products from API...</p>
          </div>
        </div>
      </div>
    );
  }

  // Combine static categories with API categories
  const allCategories = ['All Categories', ...apiCategories.map(c => c.charAt(0).toUpperCase() + c.slice(1))];

  return (
    <div className="products-dashboard">
      <div className="products-content">
        {/* Header */}
        <div className="products-header">
          <div className="products-title-section">
            <h1 className="products-title">PRODUCT MANAGEMENT</h1>
            <span className="products-count">{filteredProducts.length} Products Found</span>
            {apiError && <span className="api-note">{apiError}</span>}
            {products.some(p => p.apiData) && (
              <span className="api-badge-header">API Connected</span>
            )}
          </div>
          <div className="header-actions">
            <button className="export-btn" onClick={exportProducts}>
              <FiDownload /> Export
            </button>
            <button className="refresh-btn" onClick={refreshProducts} disabled={refreshing}>
              <FiRefreshCw className={refreshing ? 'spinning' : ''} /> Refresh
            </button>
            <button className="add-product-btn" onClick={openAddModal}>
              <FiPlus /> Add Product
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <FiPackage size={24} />
            </div>
            <div className="stat-info">
              <p>Total Products</p>
              <h3>{totalProducts}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <FiDollarSign size={24} />
            </div>
            <div className="stat-info">
              <p>Total Value</p>
              <h3>₹{totalValue.toLocaleString('en-IN')}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">
              <FiAlertCircle size={24} />
            </div>
            <div className="stat-info">
              <p>Low Stock</p>
              <h3>{lowStock}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red">
              <FiXCircle size={24} />
            </div>
            <div className="stat-info">
              <p>Out of Stock</p>
              <h3>{outOfStock}</h3>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="search-filter-bar">
          <div className="search-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by product name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select 
              value={categoryFilter} 
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              {allCategories.map(cat => (
                <option key={cat} value={cat === 'All Categories' ? 'all' : cat.toLowerCase()}>
                  {cat}
                </option>
              ))}
            </select>

            <select 
              value={statusFilter} 
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              {statuses.map(status => (
                <option key={status} value={status === 'All Status' ? 'all' : status.toLowerCase()}>
                  {status}
                </option>
              ))}
            </select>

            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <FiList />
              </button>
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <FiGrid />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedProducts.length > 0 && (
          <div className="bulk-actions">
            <span>{selectedProducts.length} products selected</span>
            <div className="bulk-buttons">
              <button className="bulk-btn delete-btn" onClick={deleteSelectedProducts} disabled={deleting}>
                <FiTrash2 /> {deleting ? 'Deleting...' : 'Delete Selected'}
              </button>
            </div>
          </div>
        )}

        {/* Products Table */}
        {viewMode === 'table' ? (
          <div className="table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th style={{ width: '4%' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0}
                    />
                  </th>
                  <th style={{ width: '8%' }}>IMAGE</th>
                  <th style={{ width: '27%' }}>PRODUCT NAME</th>
                  <th style={{ width: '10%' }}>CATEGORY</th>
                  <th style={{ width: '10%' }}>PRICE</th>
                  <th style={{ width: '8%' }}>STOCK</th>
                  <th style={{ width: '8%' }}>STATUS</th>
                  <th style={{ width: '25%' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.length > 0 ? (
                  paginatedProducts.map((product) => {
                    const primaryImage = getPrimaryImage(product.id);
                    
                    return (
                      <tr key={product.id}>
                        <td>
                          <input 
                            type="checkbox"
                            checked={selectedProducts.includes(product.id)}
                            onChange={() => handleSelectProduct(product.id)}
                          />
                        </td>
                        <td>
                          <div className="product-thumbnail" onClick={() => openImageModal(product)} style={{ cursor: 'pointer' }}>
                            {primaryImage ? (
                              <img 
                                src={primaryImage.url} 
                                alt={product.name}
                                className="thumbnail-img"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://via.placeholder.com/50?text=No+Image';
                                }}
                              />
                            ) : product.thumbnailUrl ? (
                              <img 
                                src={product.thumbnailUrl} 
                                alt={product.name}
                                className="thumbnail-img"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://via.placeholder.com/50?text=No+Image';
                                }}
                              />
                            ) : (
                              <div className="thumbnail-placeholder">
                                <FiImage size={24} color="#ccc" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="product-name">
                          <div className="product-name-container">
                            <span className="product-id-small">{product.id}</span>
                            <span className="product-name-text">{product.name}</span>
                            {product.apiData && (
                              <span className="api-badge-small">API</span>
                            )}
                          </div>
                        </td>
                        <td>{product.category}</td>
                        <td className="product-price">
                          <span className="discounted-price">{formatPrice(product.price)}</span>
                        </td>
                        <td>
                          <span className={`stock-badge ${product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : 'good'}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${product.status.toLowerCase().replace(' ', '-')}`}>
                            {product.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="image-icon-btn"
                              onClick={() => openImageModal(product)}
                              title="Manage Images"
                            >
                              <FiCamera size={16} />
                              <span className="image-count">{productImages[product.id]?.length || 0}</span>
                            </button>
                            <button 
                              className="edit-icon-btn"
                              onClick={() => openEditModal(product)}
                              title="Edit Product"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button 
                              className="delete-icon-btn"
                              onClick={() => openDeleteModal(product)}
                              title="Delete Product"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="no-data-message">
                      No products found for selected category
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          // Grid View
          <div className="products-grid">
            {paginatedProducts.length > 0 ? (
              paginatedProducts.map((product) => {
                const primaryImage = getPrimaryImage(product.id);
                
                return (
                  <div key={product.id} className="product-card">
                    <div className="product-card-header">
                      <input 
                        type="checkbox"
                        className="product-checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => handleSelectProduct(product.id)}
                      />
                      <div className="card-actions">
                        <button 
                          className="card-image-btn"
                          onClick={() => openImageModal(product)}
                          title="Manage Images"
                        >
                          <FiCamera size={14} />
                        </button>
                        <button 
                          className="card-edit-btn"
                          onClick={() => openEditModal(product)}
                          title="Edit Product"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button 
                          className="card-delete-btn"
                          onClick={() => openDeleteModal(product)}
                          title="Delete Product"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="product-card-image" onClick={() => openImageModal(product)} style={{ cursor: 'pointer' }}>
                      {primaryImage ? (
                        <img 
                          src={primaryImage.url} 
                          alt={product.name}
                          className="card-image"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/150?text=No+Image';
                          }}
                        />
                      ) : product.thumbnailUrl ? (
                        <img 
                          src={product.thumbnailUrl} 
                          alt={product.name}
                          className="card-image"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/150?text=No+Image';
                          }}
                        />
                      ) : (
                        <div className="card-image-placeholder">
                          <FiImage size={48} color="#ccc" />
                        </div>
                      )}
                    </div>
                    <div className="product-card-info">
                      <h3 className="product-card-name">{product.name}</h3>
                      <p className="product-card-id">{product.id}</p>
                      <p className="product-card-category">{product.category}</p>
                      {product.apiData && (
                        <span className="api-badge-card">API</span>
                      )}
                    </div>
                    <div className="product-card-price">
                      <span className="discounted-price">{formatPrice(product.price)}</span>
                    </div>
                    <div className="product-card-stock">
                      <span className={`stock-indicator ${product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : 'good'}`}>
                        Stock: {product.stock}
                      </span>
                      <span className={`status-badge ${product.status.toLowerCase().replace(' ', '-')}`}>
                        {product.status}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-products-message">
                <FiPackage size={48} color="#ccc" />
                <p>No products found for selected category</p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {filteredProducts.length > 0 && (
          <div className="table-footer">
            <div className="rows-selector">
              <span>Rows per page:</span>
              <select 
                value={rowsPerPage} 
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rows-dropdown"
              >
                {rowsOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="pagination-info">
              Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredProducts.length)} of {filteredProducts.length}
            </div>

            <div className="pagination-controls">
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                ←
              </button>
              <span className="page-indicator">{currentPage} / {totalPages || 1}</span>
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal - Add/Edit with Image Upload */}
      {showModal && (
        <ProductModal 
          mode={modalMode}
          product={currentProduct}
          onClose={closeModal}
          onSave={saveProduct}
          saving={saving}
        />
      )}

      {/* Image Management Modal */}
      {showImageModal && productForImage && (
        <ImageModal
          product={productForImage}
          images={productImages[productForImage.id] || []}
          onClose={closeImageModal}
          onUpload={(file) => uploadProductImage(productForImage.id, file)}
          onDelete={(imageId) => openImageDeleteModal(productForImage.id, imageId)}
          uploading={uploadingImage}
        />
      )}

      {/* Image Delete Confirmation Modal */}
      {showImageDeleteModal && imageToDelete && (
        <ImageDeleteConfirmationModal
          onConfirm={deleteProductImage}
          onCancel={() => {
            setShowImageDeleteModal(false);
            setImageToDelete(null);
          }}
          deleting={deleting}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && productToDelete && (
        <DeleteConfirmationModal
          product={productToDelete}
          onConfirm={deleteProduct}
          onCancel={closeDeleteModal}
          deleting={deleting}
        />
      )}
    </div>
  );
};

// Product Modal Component with Image Upload
const ProductModal = ({ mode, product, onClose, onSave, saving }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    category: product?.category || 'Ghee',
    price: product?.price || '',
    stock: product?.stock || '',
    description: product?.description || '',
  });
  
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const categories = ['Ghee', 'Oils', 'Food', 'Supplements', 'Dry Fruits', 'Spices'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setSelectedImage(file);
        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
      } else {
        alert('Please select a valid image file');
      }
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Please enter product name');
      return;
    }
    if (!formData.price) {
      alert('Please enter price');
      return;
    }
    if (formData.stock === '' || formData.stock === null) {
      alert('Please enter stock quantity');
      return;
    }

    const productData = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description.trim()
    };

    if (mode === 'edit' && product) {
      productData.id = product.id;
    }

    // Pass both product data and image file to save function
    onSave(productData, selectedImage);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
          <button className="modal-close" onClick={onClose} disabled={saving}>
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* IMAGE UPLOAD SECTION */}
            <div className="form-group image-upload-group">
              <label>Product Image</label>
              <div className="image-upload-container">
                {imagePreview ? (
                  <div className="image-preview-wrapper">
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                    <button 
                      type="button"
                      className="remove-image-btn"
                      onClick={handleRemoveImage}
                      disabled={saving}
                    >
                      <FiX />
                    </button>
                  </div>
                ) : (
                  <div 
                    className="image-upload-placeholder"
                    onClick={() => !saving && fileInputRef.current?.click()}
                    style={{ cursor: saving ? 'not-allowed' : 'pointer' }}
                  >
                    <FiImage size={48} />
                    <p>Click to upload product image</p>
                    <span>Supported: JPG, PNG, WEBP</span>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  style={{ display: 'none' }}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Product Name <span className="required">*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter product name"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label>Category <span className="required">*</span></label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                disabled={saving}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Price (₹) <span className="required">*</span></label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="1"
                  placeholder="Enter price"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label>Stock <span className="required">*</span></label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  step="1"
                  placeholder="Enter stock quantity"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Enter product description"
                disabled={saving}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? 'Saving...' : <><FiSave /> {mode === 'add' ? 'Add Product' : 'Save Changes'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Image Management Modal Component
const ImageModal = ({ product, images, onClose, onUpload, onDelete, uploading }) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        onUpload(file);
      } else {
        alert('Please select an image file');
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content image-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Images - {product.name}</h2>
          <button className="modal-close" onClick={onClose} disabled={uploading}>
            <FiX size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="image-upload-section">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <button 
              className="upload-image-btn" 
              onClick={triggerFileInput}
              disabled={uploading}
            >
              <FiUpload /> {uploading ? 'Uploading...' : 'Upload New Image'}
            </button>
          </div>

          <div className="images-grid">
            {images.length > 0 ? (
              images.map((image, index) => (
                <div key={image.id || index} className="image-item">
                  <img src={image.url} alt={`Product ${index + 1}`} className="product-image-preview" />
                  <button 
                    className="delete-image-btn"
                    onClick={() => onDelete(image.id)}
                    disabled={uploading}
                    title="Delete Image"
                  >
                    <FiTrash2 size={16} />
                  </button>
                  {image.isPrimary && (
                    <span className="primary-badge">Primary</span>
                  )}
                </div>
              ))
            ) : (
              <div className="no-images">
                <FiImage size={48} color="#ccc" />
                <p>No images uploaded yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onClose} disabled={uploading}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Image Delete Confirmation Modal
const ImageDeleteConfirmationModal = ({ onConfirm, onCancel, deleting }) => {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content delete-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Delete Image</h2>
          <button className="modal-close" onClick={onCancel} disabled={deleting}>
            <FiX size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="delete-icon">
            <FiTrash2 size={48} color="#ef4444" />
          </div>
          <p className="delete-message">
            Are you sure you want to delete this image?
          </p>
          <p className="delete-warning">This action cannot be undone.</p>
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="delete-confirm-btn" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Image'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Delete Confirmation Modal Component
const DeleteConfirmationModal = ({ product, onConfirm, onCancel, deleting }) => {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content delete-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Delete Product</h2>
          <button className="modal-close" onClick={onCancel} disabled={deleting}>
            <FiX size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="delete-icon">
            <FiTrash2 size={48} color="#ef4444" />
          </div>
          <p className="delete-message">
            Are you sure you want to delete <strong>"{product.name}"</strong>?
          </p>
          <p className="delete-warning">This action cannot be undone.</p>
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="delete-confirm-btn" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Product'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Products;