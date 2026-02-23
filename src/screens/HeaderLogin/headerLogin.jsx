import React from "react";

function HeaderLogin() {
  return (
    <header className="shadow-md py-4 px-6 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 border-b-2 border-blue-400">
      {/* Container for Navbar */}
      <div className="flex flex-wrap items-center justify-between max-w-screen-xl mx-auto">
        {/* Logo with Website Name */}
        <div className="flex items-center space-x-4">
          <a href="/">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSvfdlSTWDeTPiHUgW6QCO8-syOtv9KmkE9g&s"
              alt="Logo"
              className="w-10 h-10 rounded-full"
            />
          </a>
          <a href="/">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Cleora
            </h1>
          </a>
        </div>
      </div>
    </header>
  );
}

export default HeaderLogin;
