import React from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import ProductsLists from "./pages/productsForm/index.jsx";
import HomeComponent from "./screens/Home/index.jsx";
import HeaderNavBar from "./screens/Header/index.jsx";
import SelectProduct from "./pages/selectProduct/index.jsx";
import Login from "./screens/login/index.jsx";
import SignUp from "./screens/signup/index.jsx";
import AboutUs from "./screens/Aboutus/index.jsx";
import BodyMeasurementFormV from "./pages/selectProduct/BodyMeasurementFormV.jsx";
import BodyMeasurementForm from "./pages/selectProduct/Home.jsx";
import API from "./screens/API/index.jsx";
import HeaderLogin from "./screens/HeaderLogin/headerLogin.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./screens/Dashboard/index.jsx";
import ChatBot from "./components/ChatBot/ChatBot.jsx";
import InitialStoreFieldModal from "./components/InitialStoreField.jsx";
import Profile from "./screens/Profile/index.jsx";
import UserList from "./pages/userList/index.jsx";
import ProductList from "./pages/productList/index.jsx";
import AdminRoute from "./auth/AdminRoute.jsx";
import SharedPage from "./screens/SharedPage/index.jsx";
import SharedNewPage from "./screens/SharedNewPage/index.jsx";
import CleoraAIFull from "./components/ChatBot/ChatBotFull.jsx";
import Shopping from "./screens/Shopping/index.jsx";


function App() {
  const location = useLocation();

  const hideHeaderRoutes = ["/products", "/login", "/signup", "/shared"];
  const shouldHideHeader = hideHeaderRoutes.some((route) =>
    
    location.pathname === route
    // location.pathname.startsWith(route)
  );

  // const hideChatbot = location.pathname === "/login" || location.pathname === "/signup";

  const hideChatbot = ["/login", "/signup", "/askcleora"].includes(location.pathname);


  return (
    <div>
      {/* {shouldHideHeader ? <HeaderLogin /> : <HeaderNavBar />} */}
      {!shouldHideHeader && <HeaderNavBar />}

      <Routes>
        {/* Public routes */}
        {/* <Route path="/" element={<HomeComponent />} /> */}
        <Route path="/" element={<CleoraAIFull />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/about-us" element={<AboutUs />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/api" element={<API />} />

        {/* Protected routes */}

        <Route element={<ProtectedRoute/>}> 
        <Route path="/products" element={<ProductsLists />} />

        <Route path="/selectproduct" element={ <SelectProduct /> } />

        <Route path="/ai-measurement-img" element={ <SelectProduct /> } />

        <Route path="/ai-measurement" element={ <SelectProduct /> } />
        <Route path="/ai-initial-modal" element={ <InitialStoreFieldModal /> } />
        <Route path="/shared/:encodedData" element={<SharedPage />} />
        <Route path="/shared-new/:voteId" element={<SharedNewPage />} />

        <Route path="/askcleora" element={<CleoraAIFull />} />
        <Route path="/shopping" element={<Shopping />} />



        <Route
          path="/user-list"
          element={
            <AdminRoute>
              <UserList />
            </AdminRoute>
          }
        />
        </Route>

        <Route
          path="/products-list"
          element={
            <AdminRoute>
              <ProductList />
            </AdminRoute>
          }
        />

      </Routes>
        {!hideChatbot && <ChatBot />}
    </div>
  );
}

export default App;