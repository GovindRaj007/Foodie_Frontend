import React, { useContext, useState } from "react";
import axios from "axios";
import "./PlaceOrder.css";
import TopBar from "../components/TopBar";
import { CartContext } from "../context/CartContext";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import { url } from "../api";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const { cart, totalPrice, discount, clearCart } = useContext(CartContext);
  const [address, setAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    phone: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number - only allow digits
    if (name === 'phone') {
      const numericValue = value.replace(/\D/g, ''); // Remove non-digits
      if (numericValue.length <= 10) {
        setAddress((prev) => ({
          ...prev,
          [name]: numericValue,
        }));
      }
      return;
    }
    
    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validation function to check if all required fields are filled
  const isFormValid = () => {
    const requiredFields = [
      'firstName',
      'lastName', 
      'email',
      'street',
      'city',
      'state',
      'zipCode',
      'country',
      'phone'
    ];
    
    return requiredFields.every(field => 
      address[field] && address[field].trim() !== ''
    );
  };

  // Additional email validation
  const isEmailValid = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(address.email);
  };

  // Phone validation (basic)
  const isPhoneValid = () => {
    return address.phone.length === 10 && /^[0-9]+$/.test(address.phone);
  };

  // Get validation status for better UX
  const getValidationStatus = () => {
    if (!isFormValid()) {
      return 'Please fill all required fields';
    }
    if (!isEmailValid()) {
      return 'Please enter a valid email address';
    }
    if (!isPhoneValid()) {
      return 'Please enter a valid 10-digit phone number';
    }
    return '';
  };

  // Complete validation
  const isAllValid = () => {
    return isFormValid() && isEmailValid() && isPhoneValid();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Assuming you have a method to get the token
      const token = localStorage.getItem("token");

      await axios.post(
         `${url}/api/order`,
        {
          items: cart,
          amount: totalPrice - discount,
          address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Clear the cart after successful order placement
      clearCart();

      // Handle successful order placement (e.g., redirect to a confirmation page or show a success message)
      toast.success("Order placed Successfully");
      Swal.fire("Order placed Succesfully","Go to Home to order more","success");
      // alert("Order placed successfully!");

      // Optionally reset address state here
      setAddress({
        firstName: "",
        lastName: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        phone: "",
      });
      // Redirect to cart page after successful order
      navigate("/cart");
    } catch (error) {
      console.error("Error placing order:", error);
      // Handle error
      console.log(`${error}`);
      alert("Please Login for Placing Order");
    }
  };

  return (
    <>
      <TopBar />
      <form className="place-order" onSubmit={handleSubmit}>
        <div className="place-order-left">
          <p className="title">Delivery Information</p>
          <div className="multi-fields">
            <input
              type="text"
              name="firstName"
              placeholder="First Name *"
              value={address.firstName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last Name *"
              value={address.lastName}
              onChange={handleChange}
              required
            />
          </div>
          <input
            type="email"
            name="email"
            placeholder="Email Address *"
            value={address.email}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="street"
            placeholder="Street *"
            value={address.street}
            onChange={handleChange}
            required
          />
          <div className="multi-fields">
            <input
              type="text"
              name="city"
              placeholder="City *"
              value={address.city}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="state"
              placeholder="State *"
              value={address.state}
              onChange={handleChange}
              required
            />
          </div>
          <div className="multi-fields">
            <input
              type="text"
              name="zipCode"
              placeholder="Zip Code *"
              value={address.zipCode}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="country"
              placeholder="Country *"
              value={address.country}
              onChange={handleChange}
              required
            />
          </div>
          <input
            type="tel"
            name="phone"
            placeholder="Phone (10 digits) *"
            value={address.phone}
            onChange={handleChange}
            required
            maxLength="10"
          />
        </div>
        <div className="place-order-right">
          <div className="cart-total">
            <h2>Cart Total</h2>
            <div>
              <div className="cart-total-details">
                <p>Subtotal</p>
                <p>₹{totalPrice.toFixed(2)}</p>
              </div>
              <div className="cart-total-details">
                <p>Delivery Fee</p>
                <p>₹{totalPrice === 0 ? 0 : 2}</p>
              </div>
              <div className="cart-total-details">
                <p>Discount</p>
                <p>₹{discount.toFixed(2)}</p>
              </div>
              <hr />
              <div className="cart-total-details">
                <b>Total</b>
                <b>₹{(totalPrice - discount + 2).toFixed(2)}</b>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={!isAllValid()}
              className={`payment-button ${!isAllValid() ? 'disabled' : ''}`}
              title={!isAllValid() ? getValidationStatus() : 'Proceed to Payment'}
            >
              PROCEED TO PAYMENT
            </button>
            
            {!isAllValid() && (
              <p className="validation-message">{getValidationStatus()}</p>
            )}
          </div>
        </div>
      </form>
    </>
  );
};

export default PlaceOrder;
