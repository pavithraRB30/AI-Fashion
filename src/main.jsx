import { createRoot } from 'react-dom/client';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { useEffect  } from "react";
import './index.css';
import App from './App.jsx';
import Modal from "react-modal";

Modal.setAppElement("#root");

const baseURL = import.meta.env.VITE_API_URL;
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 1 minute (change to 86400000 for 24h)

const RootApp = () => {
const navigate = useNavigate();

  // useEffect(() => {
  //   const storedLoginTime = localStorage.getItem("loginTime");
  //   const isLoggedInFlag = localStorage.getItem("isLoggedIn") === "true";

  //   if (storedLoginTime && isLoggedInFlag) {
  //     const now = Date.now();
  //     const loginTime = parseInt(storedLoginTime, 10);
  //     const sessionDuration = 5 * 1000; // 1 minute, adjust as needed (e.g., 86400000 for 24h)

  //     if (now - loginTime >= sessionDuration) {
  //       // Session expired
  //       localStorage.removeItem("loginTime");
  //       localStorage.removeItem("isLoggedIn");
  //       localStorage.removeItem("userData");
  //       navigate("/login");
  //     }
  //   } else {
  //     navigate("/login");
  //   }
  // }, [navigate]);

  useEffect(() => {
    const storedLoginTime = localStorage.getItem("loginTime");
    const isLoggedInFlag = localStorage.getItem("isLoggedIn") === "true";

    if (storedLoginTime && isLoggedInFlag) {
      const loginTime = parseInt(storedLoginTime, 10);
      const now = Date.now();
      const timeLeft = SESSION_DURATION - (now - loginTime);

      if (timeLeft <= 0) {
        logout();
      } else {
        const timeoutId = setTimeout(() => {
          logout();
        }, timeLeft);

        return () => clearTimeout(timeoutId);
      }
    } else {
      logout();
    }

    function logout() {

      localStorage.removeItem("loginTime");
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("userData");

    //   toast.error("Session Expired",{
    //   autoClose: 500,
    // });

    if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
      navigate("/login");
      // window.location.href = "/login";
    }
    }
  }, [navigate]);

  return <App/>;
};

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <RootApp />
  </BrowserRouter>
);
