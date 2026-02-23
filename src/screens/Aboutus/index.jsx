import React from 'react';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="text-center py-10">
        <h1 className="text-4xl font-semibold text-indigo-600">AI Fashion</h1>
        <p className="text-lg text-gray-600 mt-2">Innovating fashion with technology</p>
      </header>

      <section className="text-center my-12">
        <h2 className="text-3xl font-semibold text-indigo-600">About Us</h2>
        <p className="text-lg text-gray-700 mt-4 max-w-3xl mx-auto">
          We are a team of passionate individuals committed to revolutionizing the fashion industry by combining the power of AI and technology. Our goal is to create innovative solutions that enhance user experience and make fashion more accessible.
        </p>
      </section>

      {/* <section className="text-center my-12">
        <h2 className="text-3xl font-semibold text-indigo-600">Meet Our Team</h2>
        <div className="grid md:grid-cols-3 gap-8 mt-8">
          <div className="bg-white shadow-lg rounded-lg p-6">
            <img
              src="https://randomuser.me/api/portraits/men/1.jpg"
              alt="Team Member"
              className="rounded-full w-32 mx-auto"
            />
            <h3 className="text-xl font-semibold mt-4">John Doe</h3>
            <p className="text-gray-600">CEO & Founder</p>
          </div>
          <div className="bg-white shadow-lg rounded-lg p-6">
            <img
              src="https://randomuser.me/api/portraits/women/1.jpg"
              alt="Team Member"
              className="rounded-full w-32 mx-auto"
            />
            <h3 className="text-xl font-semibold mt-4">Jane Smith</h3>
            <p className="text-gray-600">Lead Developer</p>
          </div>
          <div className="bg-white shadow-lg rounded-lg p-6">
            <img
              src="https://randomuser.me/api/portraits/men/2.jpg"
              alt="Team Member"
              className="rounded-full w-32 mx-auto"
            />
            <h3 className="text-xl font-semibold mt-4">Mike Johnson</h3>
            <p className="text-gray-600">Design Director</p>
          </div>
        </div>
      </section> */}

      <section className="bg-indigo-600 text-white py-12 text-center">
        <h2 className="text-3xl font-semibold">Our Values</h2>
        <p className="text-lg mt-4">Innovation, Integrity, and Customer-Centricity</p>
      </section>

      <section className="my-12 text-center">
        <h2 className="text-3xl font-semibold text-indigo-600">Get in Touch</h2>
        <form className="mt-8 max-w-3xl mx-auto">
          <div className="grid gap-6">
            <input
              type="text"
              placeholder="Your Name"
              className="p-3 border border-gray-300 rounded-md"
            />
            <input
              type="email"
              placeholder="Your Email"
              className="p-3 border border-gray-300 rounded-md"
            />
            <textarea
              placeholder="Your Message"
              rows="4"
              className="p-3 border border-gray-300 rounded-md"
            />
            <button type="submit" className="bg-indigo-600 text-white py-2 px-6 rounded-md">
              Send Message
            </button>
          </div>
        </form>
      </section>

      <footer className="bg-gray-800 text-white py-6 text-center">
        <div className="flex justify-center space-x-6">
          <a href="#" className="text-indigo-500">Facebook</a>
          <a href="#" className="text-indigo-500">Twitter</a>
          <a href="#" className="text-indigo-500">LinkedIn</a>
        </div>
        <p className="mt-4">&copy; 2025 AI Fashion. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default AboutUs;