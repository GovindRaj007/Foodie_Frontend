import React, { useContext, useState, useEffect, useRef } from "react";
import { url } from "../api";
import { useParams, useNavigate } from "react-router-dom";
import TopBar from "./TopBar";
import { CartContext } from "../context/CartContext";
import Swal from "sweetalert2";
import LoginPopup from "./LoginPopup";

const ProductMenu = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState({});
  const [imageLoading, setImageLoading] = useState({});
  const [showLogin, setShowLogin] = useState(false);
  const [pendingAdd, setPendingAdd] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const { firmId, firmName } = useParams();
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const productHandler = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${url}/product/${firmId}/products`);
      const newProductData = await response.json();
      setProducts(newProductData.products);
      
      // Don't initialize loading state here - let each image manage its own loading state
      setImageLoading({});
      setImageErrors({});
    } catch (error) {
      console.error("failed to fetch", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    productHandler();
  }, [firmId]);

  // Debug effect to log image patterns when products load
  useEffect(() => {
    if (products.length > 0) {
      console.log('Sample product image paths:', products.slice(0, 3).map(p => ({
        name: p.productName,
        image: p.image,
        fullUrl: `${url}/uploads/${p.image}`
      })));
    }
  }, [products]);

  const handleImageError = (productId, currentIndex = 0) => {
    const item = products.find(p => p._id === productId);
    if (!item) return;

    const imageUrls = [
      `${url}/uploads/${item.image}`, // Standard format
      `${url}/${item.image}`, // Direct path
      item.image, // If it's already a full URL
      `https://backend-nodejs-foodie-br9m.onrender.com/uploads/${item.image}`, // Full URL fallback
      `https://backend-nodejs-foodie-br9m.onrender.com/${item.image}`, // Another fallback
    ];

    const nextIndex = currentIndex + 1;
    if (nextIndex < imageUrls.length) {
      // Try the next URL
      const img = document.querySelector(`img[data-product-id="${productId}"]`);
      if (img) {
        img.src = imageUrls[nextIndex];
        img.setAttribute('data-current-index', nextIndex);
      }
    } else {
      // All URLs failed, use default image
      setImageErrors(prev => ({
        ...prev,
        [productId]: true
      }));
      setImageLoading(prev => ({
        ...prev,
        [productId]: false
      }));
    }
  };

  const handleImageLoadStart = (productId) => {
    // Only show shimmer if image is not already cached/loaded quickly
    const timer = setTimeout(() => {
      setImageLoading(prev => ({
        ...prev,
        [productId]: true
      }));
    }, 100); // Show shimmer only if loading takes more than 100ms
    
    // Store timer to clear it if image loads quickly
    return timer;
  };

  const handleImageLoad = (productId, timer) => {
    // Clear the timer if image loads before 100ms
    if (timer) {
      clearTimeout(timer);
    }
    
    setImageLoading(prev => ({
      ...prev,
      [productId]: false
    }));
    setImageErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[productId];
      return newErrors;
    });
  };

  // Smart image component that only shows shimmer for slow-loading images
  const SmartImage = ({ item }) => {
    const [showShimmer, setShowShimmer] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const timerRef = useRef(null);

    const handleLoadStart = () => {
      setImageLoaded(false);
      setHasError(false);
      // Only show shimmer if image takes more than 150ms to load
      timerRef.current = setTimeout(() => {
        setShowShimmer(true);
      }, 150);
    };

    const handleLoad = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setShowShimmer(false);
      setImageLoaded(true);
    };

    const handleError = (e) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setShowShimmer(false);
      
      const currentIndex = parseInt(e.target.getAttribute('data-current-index') || '0');
      const imageUrls = [
        `${url}/uploads/${item.image}`,
        `${url}/${item.image}`,
        item.image,
      ];

      const nextIndex = currentIndex + 1;
      if (nextIndex < imageUrls.length) {
        e.target.src = imageUrls[nextIndex];
        e.target.setAttribute('data-current-index', nextIndex);
        handleLoadStart(); // Start timer again for next URL
      } else {
        setHasError(true);
      }
    };

    useEffect(() => {
      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }, []);

    return (
      <div className="image-container" style={{ position: 'relative' }}>
        {showShimmer && !hasError && (
          <div className="shimmer-container"></div>
        )}
        
        {hasError ? (
          <img
            src={FoodieLogo} 
            alt={item.productName}
            className="default-food-image"
          />
        ) : (
          <img 
            src={getImageUrl(item)} 
            alt={item.productName}
            data-product-id={item._id}
            data-current-index="0"
            style={{ 
              display: showShimmer ? 'none' : 'block',
              opacity: imageLoaded ? 1 : 0,
              transition: 'opacity 0.3s ease'
            }}
            onLoadStart={handleLoadStart}
            onLoad={handleLoad}
            onError={handleError}
          />
        )}
      </div>
    );
  };

  const getImageUrl = (item) => {
  // Start with the most common format from the old backend
  return `${url}/uploads/${item.image}`;
  };

  // Listen for token changes (after login/signup)
  useEffect(() => {
    if (token && pendingAdd) {
      // Add the item to cart after successful login/signup
      addToCart(pendingAdd.product, pendingAdd.quantity);
      setPendingAdd(null);
    }
  }, [token]);

  const handleAddToCart = async (product) => {
    // Check if user is signed in
    const userToken = localStorage.getItem("token");
    if (!userToken) {
      // Prompt user to sign in or sign up
      const { value: quantity } = await Swal.fire({
        title: "Sign in required",
        text: "Please sign in or sign up to add items to your cart.",
        input: "number",
        inputLabel: "Quantity",
        inputValue: 1,
        inputAttributes: { min: 1, step: 1 },
        showCancelButton: true,
        confirmButtonText: "Sign In / Sign Up",
        cancelButtonText: "Cancel",
        customClass: { container: "swal-container", input: "swal-input" },
      });
      if (quantity) {
        setPendingAdd({ product, quantity: parseInt(quantity, 10) });
        setShowLogin(true);
      }
      return;
    }
    // If signed in, proceed as normal
    const { value: quantity } = await Swal.fire({
      title: "Enter Quantity",
      input: "number",
      inputLabel: "Quantity",
      inputValue: 1,
      inputAttributes: { min: 1, step: 1 },
      confirmButtonText: "Add to Cart",
      showCancelButton: true,
      cancelButtonText: "Cancel",
      customClass: { container: "swal-container", input: "swal-input" },
    });
    if (quantity) {
      const parsedQuantity = parseInt(quantity, 10);
      if (parsedQuantity > 0) {
        addToCart(product, parsedQuantity);
      }
    }
  };

  return (
    <>
      <TopBar />
      {showLogin && (
        <LoginPopup setShowLogin={setShowLogin} setToken={setToken} />
      )}
      <section className="productSection">
        <h3>{firmName}</h3>
        
        {loading ? (
          <div className="loaderSection">
            <div className="spinner"></div>
            <h3>Loading delicious items...</h3>
          </div>
        ) : products.length === 0 ? (
          <div className="loaderSection">
            <h3>No items available</h3>
          </div>
        ) : (
          products.map((item) => (
            <div className="productBox" key={item._id}>
              <div>
                <div>
                  <strong>{item.productName}</strong>
                </div>
                <div>₹{item.price}</div>
                <div>{item.description}</div>
              </div>
              <div className="productGroup">
                <SmartImage item={item} />
                <div className="addButton" onClick={() => handleAddToCart(item)}>ADD</div>
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
};

export default ProductMenu;
