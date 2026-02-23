// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// const baseURL = import.meta.env.VITE_API_URL;
// const Login = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const navigate = useNavigate();

//   // Auto-login if within 1-day session
//   useEffect(() => {
//   const storedLoginTime = localStorage.getItem("loginTime");
//   const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

//   if (storedLoginTime && isLoggedIn) {
//     const now = Date.now();
//     const loginTime = parseInt(storedLoginTime, 10);

//     if (now - loginTime < 86400000) {
//       navigate("/selectproduct");
//     } else {
//       localStorage.removeItem("loginTime");
//       localStorage.removeItem("isLoggedIn");
//       localStorage.removeItem("userData");
//     }
//   }
// }, [navigate]);

//   const validateForm = () => {
//     const errors = {};

//     if (!email.trim()) {
//       errors.email = "Email is required.";
//     } else if (
//       !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
//     ) {
//       errors.email = "Enter a valid email address.";
//     }

//     if (!password.trim()) {
//       errors.password = "Password is required.";
//     } else if (password.length < 6) {
//       errors.password = "Password must be at least 6 characters.";
//     }

//     setErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrors({});

//     if (!validateForm()) return;

//     try {
//       const response = await axios.post(`${baseURL}/api/login`, { email, password });

      

//       const { status, message, token, userdetails } = response.data;

//       console.log("userdetails..",userdetails?.userId);

//       console.log("name",userdetails?.name);
      

//       if (status === "Success") {
//         // Store token in localStorage (or cookie if using secure storage)
//         // localStorage.setItem("token", token);
//         localStorage.setItem("loginTime", new Date().getTime().toString());
//         // localStorage.setItem("user", JSON.stringify(userdetails));
//         localStorage.setItem("isLoggedIn", "true");
//         // localStorage.setItem("userData", userdetails);

//         localStorage.setItem("userData", JSON.stringify(userdetails));

//         toast.success(message || "Successfully logged in", {
//           onClose: () => navigate("/selectproduct"),
//           autoClose: 1000,
//         });
//       }
//     } catch (error) {
//       const status = error.response?.status;
//       const message = error.response?.data?.message ||  "";

//       if (status === 400) {
//         // Validation error (like missing email or password)
//         setErrors((prev) => ({
//           ...prev,
//           email: message.includes("email") ? message : "",
//           password: message.includes("password") ? message : "",
//         }));
//       } else if (status === 401) {
//         // Invalid credentials
//         setErrors((prev) => ({
//           ...prev,
//           password: message || "Invalid email or password.",
//         }));
//       } else {
//         // Unexpected server error
//         setErrors((prev) => ({
//           ...prev,
//           password: "Something went wrong. Please try again.",
//         }));
//         toast.error("Something went wrong. Please try again.");
//       }
//     }
//   };

//   return (
//     <div className="min-h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 px-4">
//       <ToastContainer position="top-center" />
//       <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-xl transform transition duration-500">
//         <div className="text-center">
//           <h2 className="text-3xl font-extrabold text-gray-800">
//             Welcome Back 👋
//           </h2>
//           <p className="text-sm text-center text-gray-600 mt-2 pe-4">
//             Login to access your dashboard
//           </p>
//         </div>
//         <form className="space-y-4" onSubmit={handleSubmit}>
//           <div>
//             <label
//               htmlFor="email"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Email Address
//             </label>
//             <input
//               type="email"
//               id="email"
//               name="email"
//               placeholder="Enter Email Address"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${errors.email
//                   ? "border-red-500 focus:ring-red-400"
//                   : "focus:ring-blue-400"
//                 }`}
//             />
//             {errors.email && (
//               <p className="text-red-500 text-sm mt-1">{errors.email}</p>
//             )}
//           </div>
//           <div>
//             <label
//               htmlFor="password"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Password
//             </label>
//             <input
//               type="password"
//               id="password"
//               name="password"
//               placeholder="Enter Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${errors.password
//                   ? "border-red-500 focus:ring-red-400"
//                   : "focus:ring-blue-400"
//                 }`}
//             />
//             {errors.password && (
//               <p className="text-red-500 text-sm mt-1">{errors.password}</p>
//             )}
//           </div>
//           {/* <div className="flex items-center justify-between">
//             <label className="flex items-center text-sm text-gray-600">
//               <input
//                 type="checkbox"
//                 className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-400"
//               />
//               <span className="ml-2">Remember me</span>
//             </label>
//             <a href="#" className="text-sm text-blue-500 hover:underline">
//               Forgot Password?
//             </a>
//           </div> */}
//           <button
//             type="submit"
//             className="w-full py-2 text-white bg-blue-500 rounded-lg shadow-md hover:bg-blue-600 transition duration-300 transform hover:scale-105"
//           >
//             Login
//           </button>
//         </form>
//         <p className="text-sm text-center text-gray-600">
//           Don't have an account?{" "}
//           <a href="/signup" className="text-blue-500 hover:underline">
//             Sign up
//           </a>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default Login;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const baseURL = import.meta.env.VITE_API_URL;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // useEffect(() => {
  //   const storedLoginTime = localStorage.getItem("loginTime");
  //   const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  //   if (storedLoginTime && isLoggedIn) {
  //     const now = Date.now();
  //     const loginTime = parseInt(storedLoginTime, 10);

  //     if (now - loginTime < 86400000) {
  //       navigate("/selectproduct");
  //     } else {
  //       localStorage.removeItem("loginTime");
  //       localStorage.removeItem("isLoggedIn");
  //       localStorage.removeItem("userData");
  //     }
  //   }
  // }, [navigate]);

  const validateForm = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password.trim()) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) return;

    try {
      const response = await axios.post(`${baseURL}/api/login`, { email, password });
      const { status, message, token, userdetails } = response.data;
      console.log("response.data login: ", response.data);


      if (status === "Success") {
        localStorage.setItem("loginTime", new Date().getTime().toString());
        localStorage.setItem("isLoggedIn", "true");

        // 👉 Ensure fullName is saved in localStorage
        const fullName =
          userdetails?.fullName ||
          userdetails?.name ||
          email.split("@")[0] ||
          "User";

        localStorage.setItem(
          "userData",
          JSON.stringify({
            ...userdetails,
            id: response.data.id,
            isAdmin: userdetails.isAdmin,
            isDelete: userdetails.isDelete,
            fullName,
          })
        );

        if(response.data.userdetails.isDelete !== 1) {
          toast.success(message || "Successfully logged in", {
          onClose: () => navigate("/"),
          // onClose: () => navigate("/selectproduct"),

          autoClose: 1000,
        });
        } else {
          toast.error("Your account has been deleted. Please contact to Admin side.", {
          autoClose: 3000,
        });
        }
      }
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || "";

      if (status === 400) {
        setErrors((prev) => ({
          ...prev,
          email: message.includes("email") ? message : "",
          password: message.includes("password") ? message : "",
        }));
      } else if (status === 401) {
        setErrors((prev) => ({
          ...prev,
          password: message || "Invalid email or password.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          password: "Something went wrong. Please try again.",
        }));
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 px-4">
      <ToastContainer position="top-center" />
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-xl transform transition duration-500">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-800">Welcome Back 👋</h2>
          <p className="text-sm text-gray-600 mt-2">Login to access your dashboard</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.email ? "border-red-500 focus:ring-red-400" : "focus:ring-blue-400"
              }`}
              placeholder="Enter Email Address"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-3 py-2 mt-1 border rounded-lg shadow-sm focus:ring-2 focus:outline-none ${
                errors.password ? "border-red-500 focus:ring-red-400" : "focus:ring-blue-400"
              }`}
              placeholder="Enter Password"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          </div>
          <button
            type="submit"
            className="w-full py-2 text-white bg-blue-500 rounded-lg shadow-md hover:bg-blue-600 transition duration-300 transform hover:scale-105"
          >
            Login
          </button>
        </form>
        <p className="text-sm text-center text-gray-600">
          Don't have an account?{" "}
          <a href="/signup" className="text-blue-500 hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;

