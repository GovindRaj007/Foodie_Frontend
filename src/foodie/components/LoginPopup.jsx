import React, { useState, useEffect } from 'react';
import './LoginPopup.css';
import axios from 'axios';
import { assets } from '../../assets/assets';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { url } from '../api';
import { MdOutlineVisibilityOff, MdOutlineVisibility } from "react-icons/md";

const LoginPopup = ({ setShowLogin, setToken }) => {
  const [currentState, setCurrentState] = useState("Login");
  const [showPassword, setShowPassword] = useState(false);
  const [data, setData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const onLogin = async (event) => {
    event.preventDefault();
    
    // Validation only for Sign Up
    if (currentState === "Sign Up") {
      // Validate form data for signup
      if (!data.name || !data.email || !data.password) {
        toast.error("Please fill in all required fields");
        Swal.fire("Missing Information", "Please enter name, email and password.", "warning");
        return;
      }
      
      // Validate email format for signup
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        toast.error("Please enter a valid email address");
        Swal.fire("Invalid Email", "Please enter a valid email address.", "error");
        return;
      }
      
      // Validate password length for signup
      if (data.password.length < 5) {
        toast.error("Password must be at least 5 characters");
        Swal.fire("Invalid Password", "Password must be at least 5 characters long.", "error");
        return;
      }
    }
    
    let newUrl = url;
    if (currentState === "Login") {
      newUrl += "/api/user/login";
    } else {
      newUrl += "/api/user/register";
    }
    
    try {
      console.log("Attempting login to:", newUrl);
      console.log("Data being sent:", { ...data, password: "[HIDDEN]" });
      
      const response = await axios.post(newUrl, data);
      
      console.log("Response received:", response.data);
      
      if (response.data && response.data.success) {
        Swal.fire("Welcome to Foodie!", "Login Success", "success");
        toast.success("Login Success");
        const token = response.data.token;
        localStorage.setItem("token", token);
        setToken(token);
        setShowLogin(false);
      } else {
        // Handle API response with error message
        const errorMessage = response.data?.message || "Login failed";
        handleLoginErrors(errorMessage);
      }
    } catch (error) {
      console.error("Login error:", error);
      
      // Handle different types of errors
      if (error.response) {
        // Server responded with error status
        const errorMessage = error.response.data?.message || "Invalid credentials";
        console.log("Server error message:", errorMessage);
        handleLoginErrors(errorMessage);
      } else if (error.request) {
        // Network error
        console.log("Network error:", error.request);
        Swal.fire("Network Error", "Please check your internet connection and try again.", "error");
        toast.error("Network error occurred");
      } else {
        // Other error
        console.log("Other error:", error.message);
        Swal.fire("Error", "An unexpected error occurred. Please try again.", "error");
        toast.error("Login failed");
      }
    }
  };

  const handleLoginErrors = (message) => {
    console.log("Handling error message:", message);
    
    // Ensure message is a string
    const errorMessage = String(message || "An error occurred");
    
    switch (errorMessage) {
      case "User doesn't exist":
      case "User does not exist":
        toast.info("User doesn't exist");
        Swal.fire("Please Register!", "User doesn't exist. Please create an account.", "info");
        break;
      case "Password not matching":
      case "Invalid password":
      case "Wrong password":
        toast.error("Password Wrong");
        Swal.fire("Wrong Password", "The password you entered is incorrect.", "error");
        break;
      case "User Already Exist":
      case "User already exists":
        toast.info("Email already exists");
        Swal.fire("User exists", "This email is already registered. Please login instead.", "warning");
        break;
      case "Password should have at least 5 characters":
        toast.info("Invalid Password");
        Swal.fire("Invalid Password", "Password should have at least 5 characters", "info");
        break;
      case "Invalid credentials":
        toast.error("Invalid credentials");
        Swal.fire("Login Failed", "Please check your email and password.", "error");
        break;
      default:
        toast.error("Login failed");
        Swal.fire("Login Failed", errorMessage || "Please check your credentials and try again.", "error");
    }
  };

  const handleVendorClick = () => {
    Swal.fire({
      title: 'Are you on a laptop?',
      text: 'This link is optimized for laptop view.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, open it',
      cancelButtonText: 'No, thanks'
    }).then((result) => {
      if (result.isConfirmed) {
        window.open('https://vendor-dash-board.vercel.app/', '_blank');
      }
    });
  };

  useEffect(() => {
    console.log(data);
  }, [data]);

  return (
    <div className='login-popup'>
      <form onSubmit={onLogin} className='login-popup-container'>
        <div className='login-popup-title'>
          <h2>{currentState}</h2>
          <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt="Close" />
        </div>
        <div className='login-popup-inputs'>
          {currentState === "Login" ? null : <input name='name' onChange={onChangeHandler} value={data.name} type='text' placeholder='Your name' required />}
          <input name='email' onChange={onChangeHandler} value={data.email} type='email' placeholder='Your email' required />
          <div className='password-input-container'>
            <input 
              name='password' 
              onChange={onChangeHandler} 
              value={data.password} 
              type={showPassword ? 'text' : 'password'} 
              placeholder='Your password' 
              required 
            />
            <span 
              className='password-toggle-icon' 
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <MdOutlineVisibilityOff /> : <MdOutlineVisibility />}
            </span>
          </div>
        </div>
        <button type="Submit">{currentState === "Sign Up" ? "Create Account" : "Login"}</button>
        {currentState === 'Login'
          ? <p>Create a New Account? <span onClick={() => setCurrentState("Sign Up")}>Click Here</span></p>
          : <p>Already have an account <span onClick={() => setCurrentState("Login")}>Login Here</span></p>
        }
        <p className='vendor-linkup'>
          Are You a Vendor? <span onClick={handleVendorClick}>Visit Vendor Dashboard</span>
        </p>
      </form>
    </div>
  );
};

export default LoginPopup;
