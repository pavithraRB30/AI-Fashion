import React, { useEffect, useState } from "react";
import {
  ArrowRightEndOnRectangleIcon,
  PowerIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ChevronDown } from "lucide-react";

function HeaderNavBar() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("User");
  const [menuOpen, setMenuOpen] = useState(false); // Toggle for mobile menu
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);

  console.log("userName", userName);

  const location = useLocation();

  const baseURL = import.meta.env.VITE_API_URL;

  const isAskCleora = location.pathname === "/askcleora";

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedIn);

    const storedUser = localStorage.getItem("userData");
    console.log("storedUser", storedUser);

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserName(user?.fullName || "User");
      } catch (err) {
        console.error("Invalid userData in localStorage", err);
      }
    }

    const handleUserDataUpdate = () => {
      const updatedUser = JSON.parse(localStorage.getItem("userData"));
      setUserName(updatedUser?.fullName || "User");
    };

    window.addEventListener("userDataUpdated", handleUserDataUpdate);

    // ✅ Fetch user data before cleanup
    const fetchUserDataById = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("userData"));
        const userId = user?.userId;

        const response = await axios.get(`${baseURL}/api/user/${userId}`);
        const userData = response.data.userData[0];

        console.log("response.data: ", userData.is_admin);

        if (userData.is_admin === 1) {
          console.log("test ok", userData.is_admin);
          setIsAdmin(true);
        } else {
          console.log("test not ok", userData.is_admin);
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Error fetching User Data's:", error.message);
      }
    };

    fetchUserDataById();

    // ✅ Cleanup function at the end
    return () => {
      window.removeEventListener("userDataUpdated", handleUserDataUpdate);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("loginTime");
    localStorage.removeItem("userData");
    setIsLoggedIn(false);
    navigate("/login");
  };

  const handleLogin = () => {
    navigate("/login");
  };

  function logout() {
    localStorage.removeItem("loginTime");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userData");

    //   toast.error("Session Expired",{
    //   autoClose: 500,
    // });

    if (
      window.location.pathname !== "/login" &&
      window.location.pathname !== "/signup"
    ) {
      navigate("/login");
      // window.location.href = "/login";
    }
  }

  return (
    <header
      className={`shadow-md py-4 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white sticky top-0 z-50 ${
        isAskCleora ? "block sm:hidden" : "block"
      }`}
    >
      <div className="flex items-center justify-between max-w-screen-xl mx-auto">
        {/* Logo + Brand */}
        <div className="flex items-center space-x-4">
          {/* <a href="/">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSvfdlSTWDeTPiHUgW6QCO8-syOtv9KmkE9g&s"
              alt="Logo"
              className="w-10 h-10 rounded-full"
            />
          </a> */}
          <a href="/askcleora">
            <h1 className="text-xl font-bold" style={{fontSize: '2rem'}}>Cleora</h1>
          </a>
        </div>

        {/* Hamburger Toggle */}
        <div className="sm:hidden">
          <button onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? (
              <XMarkIcon className="h-6 w-6 text-white" />
            ) : (
              <Bars3Icon className="h-6 w-6 text-white" />
            )}
          </button>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden sm:flex items-center space-x-6">
          {/* <a href="/api" className="hover:text-gray-200 font-medium">
            API
          </a> */}
          {/* {location.pathname === "/" && (
            <a href="/about-us" className="hover:text-gray-200 font-medium">
              About us
            </a>
          )} */}

          {/* {isLoggedIn && (
            <a
              href="/askcleora"
              className="hover:text-gray-200 font-medium"
            >
              Ask Cleora
            </a>
          )} */}
          {/* {isLoggedIn && (
            <a
              href="/selectproduct"
              className="hover:text-gray-200 font-medium"
            >
              TryOn
            </a>
          )} */}

          {isLoggedIn && (
            <div className="flex items-center space-x-4 font-medium">
              <span>
                Hello {userName},
                <a
                  href="/askcleora"
                  className="hover:text-gray-200 font-medium"
                >
                  {" "}
                  Ask Cleora
                </a>
              </span>
              <a href="/dashboard" className="hover:text-gray-200 font-medium">
                My Closet
              </a>
              <a 
              // href="/shopping" 
              className="hover:text-gray-200 font-medium">
                Shopping
              </a>
              {isAdmin && (
                <>
                  <a
                    href="/user-list"
                    className="hover:text-gray-200 font-medium"
                  >
                    Users List
                  </a>
                  <a
                href="/selectproduct"
                className="block text-white hover:text-gray-300"
              >
                TryOn
              </a>
                </>
              )}
              <button
                onClick={logout}
                className="hover:text-gray-200 font-medium"
              >
                Logout
              </button>
            </div>
          )}

          {/* {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 hover:text-red-200 font-medium"
              title="Logout"
            >
              <PowerIcon className="h-5 w-5" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center space-x-1 hover:text-green-200 font-medium"
              title="Login"
            >
              <ArrowRightEndOnRectangleIcon className="h-5 w-5" />
              <span>Login</span>
            </button>
          )} */}
        </nav>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="sm:hidden mt-4 space-y-2 px-2">
          {isLoggedIn && (
            <div className="flex items-center space-x-2">
              <span className="text-white font-medium">
                Hello {userName},
                <a href="/askcleora" className="text-white hover:text-gray-300">
                  Ask Cleora
                </a>
              </span>
            </div>
          )}
          {/* <a href="/api" className="block text-white hover:text-gray-300">
            API
          </a> */}
          {isLoggedIn && (
            <>
              {/* <a
                href="/askcleora"
                className="block text-white hover:text-gray-300"
              >
                Ask Cleora
              </a> */}
              {/* <a
                href="/selectproduct"
                className="block text-white hover:text-gray-300"
              >
                TryOn
              </a> */}
              {/* <a
                href="/profile"
                className="block text-white hover:text-gray-300"
              >
                Profile
              </a> */}
              <a
                href="/dashboard"
                className="block text-white hover:text-gray-300"
              >
                My Closet
              </a>
              <a
                // href="/shopping"
                className="block text-white hover:text-gray-300"
              >
                Shopping
              </a>

              {isAdmin && (
                <>
                  <a
                    href="/user-list"
                    className="block text-white hover:text-gray-300"
                  >
                    Users List
                  </a>
                  <a
                href="/selectproduct"
                className="block text-white hover:text-gray-300"
              >
                TryOn
              </a>
                </>
              )}
            </>
          )}

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-white hover:text-red-300"
              title="Logout"
            >
              <PowerIcon className="h-5 w-5" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center space-x-1 text-white hover:text-green-300"
              title="Login"
            >
              <ArrowRightEndOnRectangleIcon className="h-5 w-5" />
              <span>Login</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}

export default HeaderNavBar;
