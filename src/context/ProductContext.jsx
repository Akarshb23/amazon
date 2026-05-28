import React, { createContext, useContext, useState, useEffect } from 'react';
import { products as initialProducts, categories } from '../data/products';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(250); 
  const [selectedRating, setSelectedRating] = useState(0); 
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500); 
    return () => clearTimeout(timer);
  }, [selectedCategory, sortBy, priceRange, selectedRating]);

  
  const filteredProducts = products.filter((product) => {
    
    const matchesSearch = searchQuery.trim() === '' || 
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;

    
    const matchesPrice = product.price <= priceRange;

    
    const matchesRating = product.rating >= selectedRating;

    return matchesSearch && matchesCategory && matchesPrice && matchesRating;
  }).sort((a, b) => {
    
    if (sortBy === 'price-low') {
      return a.price - b.price;
    }
    if (sortBy === 'price-high') {
      return b.price - a.price;
    }
    if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    if (sortBy === 'best-seller') {
      return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0);
    }
    
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        priceRange,
        setPriceRange,
        selectedRating,
        setSelectedRating,
        sortBy,
        setSortBy,
        loading,
        filteredProducts
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
