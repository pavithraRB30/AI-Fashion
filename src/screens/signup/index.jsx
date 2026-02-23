import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const baseURL = import.meta.env.VITE_API_URL;
const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    number: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [newRegisterFieldPopup, setNewRegisterFieldPopup] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required.";
    } else if (formData.fullName.length < 3) {
      errors.fullName = "Full name must be at least 3 characters.";
    }

    
  // Mobile number is optional
  if (formData.number.trim()) {
    // Regex for UAE number formats like +971-50-1234567 or +971501234567
    const uaeRegex = /^(\+971|971)?-?\d{2}-?\d{7}$/;

    if (!uaeRegex.test(formData.number.trim())) {
      errors.number = "Invalid UAE mobile number format. Expected format: +971-XX-XXXXXXX";
    }
  }

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email)
    ) {
      errors.email = "Enter a valid email address.";
    }

    if (!formData.password.trim()) {
      errors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    if (!formData.confirmPassword.trim()) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  try {
    const response = await axios.post(`${baseURL}/api/register`, formData);
    console.log("response: ", response.data);

    const userData = {
      userId: response.data.userId,
      fullName: formData.fullName,
      number: formData.number,
      email: formData.email,
      isAdmin: response.data.isAdmin,
      isDelete: response.data.isDelete,
    };
    
    localStorage.setItem("userData", JSON.stringify(userData));
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("loginTime", new Date().getTime().toString());

    console.log("userData",userData);
    
    // If successful (status 201), show success toast and redirect
    toast.success(response.data.message || "Account created!", {
      autoClose: 2000,
      onClose: () => navigate("/ai-initial-modal", { state: { newRegisterFieldPopup: true } }),
    });

    console.log("navigate: ", navigate, window.location.pathname);
  } catch (error) {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    if (status === 409) {
      // Email already exists
      toast.error(message || "Email already exists.");
    } else if (status === 400) {
      // Validation errors from server
      toast.error(message || "Invalid input. Please check your details.");
    } else {
      // Other errors (e.g., server error)
      toast.error( message || "Signup failed. Please try again later.");
    }
  }
};

useEffect(()=> {
  console.log("newRegisterFieldPopup: ", newRegisterFieldPopup);
}, [newRegisterFieldPopup])

  return (
    <div className="min-h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 px-4">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white shadow-lg rounded-xl transform transition duration-500">
        <ToastContainer />
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Create an Account
        </h2>
        <p className="text-sm text-center text-gray-600">
          Sign up to get started!
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-gray-700"
            >
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              placeholder="Enter your name"
              value={formData.fullName}
              onChange={handleChange}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.fullName
                  ? "border-red-500 focus:ring-red-400"
                  : "focus:ring-blue-400"
              }`}
            />
            {errors.fullName && (
              <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label
              htmlFor="number"
              className="block text-sm font-medium text-gray-700"
            >
              Mobile No
            </label>
            <input
              type="text"
              id="number"
              name="number"
              placeholder="Enter Mobile Number"
              value={formData.number}
              onChange={handleChange}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.number
                  ? "border-red-500 focus:ring-red-400"
                  : "focus:ring-blue-400"
              }`}
            />
            {errors.number && (
              <p className="text-red-500 text-sm mt-1">{errors.number}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter Email Address"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.email
                  ? "border-red-500 focus:ring-red-400"
                  : "focus:ring-blue-400"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.password
                  ? "border-red-500 focus:ring-red-400"
                  : "focus:ring-blue-400"
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Re-Enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.confirmPassword
                  ? "border-red-500 focus:ring-red-400"
                  : "focus:ring-blue-400"
              }`}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm mt-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-2 text-white bg-blue-500 rounded-lg shadow-md hover:bg-blue-600 transition duration-300 transform hover:scale-105"
          >
            Sign Up
          </button>
        </form>

        {/* Footer */}
        <p className="text-sm text-center text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-blue-500 hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
