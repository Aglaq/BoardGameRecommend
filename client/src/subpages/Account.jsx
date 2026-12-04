import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { URL } from "../config";
import axios from "axios";
import GamesGrid from "../components/GamesGrid.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Account = () => {
  const [list, setList] = useState([]);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const controller = new AbortController();

    async function showFavourite() {
      try {
        const response = await axios.get(`${URL}/favourites`, {
          signal: controller.signal,
        });
        setList(response.data?.data ?? []);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error(err);
          setError("Couldn't load games.");
        }
      }
    }

    showFavourite();
    return () => controller.abort();
  }, []);

  return (
    <>
      <h1>Account Page</h1>
      <GamesGrid list={list} />
      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
      >
        logout
      </button>
    </>
  );
};

export default Account;
