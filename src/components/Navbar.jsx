import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { isLoggedIn } = useAuth();
  return (
    <div className="navbar">
      <NavLink to={"/"}>Home</NavLink>

      {isLoggedIn === false && (
        <>
          <NavLink to="/register">Sign Up</NavLink>
          <NavLink to="/login">Log In</NavLink>
        </>
      )}

      {isLoggedIn === true && <NavLink to="/account">My Account</NavLink>}
    </div>
  );
};

export default Navbar;
