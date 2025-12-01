// File: src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";

// Import your Layout (SidebarLayout) and pages
import Layout from "./components/Layout";  // Layout.jsx with MUI sidebar
import Extractor from "./pages/Extractor"; // Extractor.js

// Wrapper to handle Layout and routes
function AppWrapper() {
  const navigate = useNavigate();

  // Handle Logout
  const handleLogout = () => {
    // Clear any auth/session if needed
    console.log("Logout clicked");
    navigate("/"); // Redirect to home or login page
  };

  return (
    <Layout onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<div>Welcome to JavaApp</div>} />
        <Route path="ui/page/Extractor" element={<Extractor />} />
        <Route path="*" element={<div>Page Not Found</div>} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}

export default App;
