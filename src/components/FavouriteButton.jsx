import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

const FavouriteButton = ({ id }) => {
  const { isLoggedIn, favourites, addFavourite, removeFavourite } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  let isFavourite = false;

  if (favourites.includes(Number(id))) {
    isFavourite = true;
  }

  let label;
  if (isLoggedIn == null) {
    return null;
  } else if (isLoggedIn && isFavourite) {
    label = "Remove from Favourites";
  } else {
    label = "Add to Favourites";
  }

  const handleClick = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (!isFavourite) {
        await addFavourite(id);
      } else {
        await removeFavourite(id);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong, try again");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button disabled={busy} onClick={handleClick}>
        {label}
      </button>
      {error && <p>{error}</p>}
    </>
  );
};

export default FavouriteButton;
