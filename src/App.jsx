import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router";
import Game from "./subpages/Game.jsx";
import Games from "./subpages/Games.jsx";
import Login from "./subpages/Login.jsx";
import NearbyMap from "./subpages/NearbyMap.jsx";
import Register from "./subpages/Register.jsx";
import Account from "./subpages/Account.jsx";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";

function App() {
  const { isLoggedIn } = useAuth();
  return (
    <>
      <Router>
        <ScrollToTop />
        <Navbar />
        <div id="main">
          <div className="mainpart">
            <Routes>
              <Route path="/" element={<Navigate to="/games" />} />
              <Route path="/games" element={<Games />} />
              <Route
                path="/login"
                element={isLoggedIn ? <Navigate to="/account" /> : <Login />}
              />
              <Route
                path="/register"
                element={isLoggedIn ? <Navigate to="/account" /> : <Register />}
              />
              <Route
                path="/account"
                element={!isLoggedIn ? <Navigate to="/" /> : <Account />}
              />
              <Route path="/games/:id" element={<Game />} />
              <Route
                path="/map"
                element={
                  isLoggedIn === null ? null : isLoggedIn ? (
                    <NearbyMap />
                  ) : (
                    <Navigate to="/login" />
                  )
                }
              />
            </Routes>
          </div>
          <Sidebar />
        </div>
      </Router>
    </>
  );
}

export default App;
