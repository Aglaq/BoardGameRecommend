import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import * as jose from "jose";
import { URL } from "../config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(JSON.parse(localStorage.getItem("token")));
  const [favourites, setFavourites] = useState([]);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavourites([]);
      return;
    }
    async function loadFavourites() {
      try {
        const response = await axios.get(`${URL}/favourites/ids`);
        setFavourites(response.data?.data ?? []);
      } catch (err) {
        console.error(err);
      }
    }
    loadFavourites();
  }, [isLoggedIn]);

  useEffect(() => {
    const verify_token = async () => {
      try {
        if (!token) {
          setIsLoggedIn(false);
        } else {
          axios.defaults.headers.common["Authorization"] = token;
          const response = await axios.post(`${URL}/users/verify_token`);
          return response.data.ok ? login(token) : logout();
        }
      } catch (error) {
        console.log(error);
      }
    };
    verify_token();
  }, [token]);

  const login = (token) => {
    axios.defaults.headers.common["Authorization"] = token;
    let decodedToken = jose.decodeJwt(token);
    let user = {
      email: decodedToken.userEmail,
      id: decodedToken.userId,
    };
    localStorage.setItem("token", JSON.stringify(token));
    setIsLoggedIn(true);
    setUser(user);
  };

  const logout = () => {
    delete axios.defaults.headers.common["Authorization"];
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
  };

  const addFavourite = async (id) => {
    await axios.post(`${URL}/favourites/${id}`);
    setFavourites((prev) =>
      prev.includes(Number(id)) ? prev : [...prev, Number(id)],
    );
  };

  const removeFavourite = async (id) => {
    await axios.delete(`${URL}/favourites/${id}`);
    setFavourites((prev) => prev.filter((f) => f !== Number(id)));
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        user,
        token,
        setToken,
        login,
        logout,
        favourites,
        addFavourite,
        removeFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
