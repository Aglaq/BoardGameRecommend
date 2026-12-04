const Games = require("../models/games_models.js");
const Favourites = require("../models/favourites_models.js");
const getBggId = (req) => parseInt(req.params.id);
const jwt = require("jsonwebtoken");
const jwt_secret = process.env.JWT_SECRET;

const getUserId = (req) => {
  try {
    const decoded = jwt.verify(req.headers.authorization, jwt_secret);
    return decoded.userId;
  } catch {
    return null;
  }
};

const addFavourite = async (req, res) => {
  const userId = getUserId(req);
  const bggId = getBggId(req);
  if (!userId) {
    return res.status(401).json({ ok: false, message: "Not logged in" });
  }
  if (isNaN(bggId)) {
    return res.status(400).json({ ok: false, message: "Invalid ID" });
  }
  try {
    await Favourites.create({
      user_id: userId,
      game_id: bggId,
    });
    res.status(201).json({ ok: true, data: "added" });
  } catch (error) {
    if (error.code === 11000) {
      return res.json({ ok: true, data: "already added" });
    }
    console.log(error);
    res.status(500).json({ ok: false, message: error.message });
  }
};

const removeFavourite = async (req, res) => {
  const userId = getUserId(req);
  const bggId = getBggId(req);
  if (isNaN(bggId)) {
    return res.status(400).json({ ok: false, message: "Invalid ID" });
  }
  if (!userId) {
    return res.status(401).json({ ok: false, message: "Not logged in" });
  }
  try {
    await Favourites.deleteOne({ user_id: userId, game_id: bggId });
    res.status(200).json({ ok: true, data: "removed" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ ok: false, message: error.message });
  }
};

const listFavourites = async (req, res) => {
  const userId = getUserId(req);

  if (!userId) {
    return res.status(401).json({ ok: false, message: "Not logged in" });
  }
  try {
    const favs = await Favourites.find({ user_id: userId })
      .select("game_id")
      .lean();
    const games = await Games.find({
      bgg_id: { $in: favs.map((f) => f.game_id) },
    })
      .select("bgg_id title year miniature")
      .lean();

    const list = games.map((g) => ({
      id: g.bgg_id,
      title: g.title,
      year: g.year,
      miniature: g.miniature,
    }));
    res.json({ ok: true, data: list });
  } catch (error) {
    console.log(error);
    res.status(500).json({ ok: false, message: error.message });
  }
};

const listFavouritesId = async (req, res) => {
  const userId = getUserId(req);
  try {
    const favs = await Favourites.find({ user_id: userId })
      .select("game_id")
      .lean();
    const games = await Games.find({
      bgg_id: { $in: favs.map((f) => f.game_id) },
    })
      .select("bgg_id")
      .lean();

    const list = games.map((g) => ({
      id: g.bgg_id,
    }));
    res.json({ ok: true, data: list });
  } catch (error) {
    console.log(error);
    res.status(500).json({ ok: false, message: error.message });
  }
};

module.exports = {
  addFavourite,
  removeFavourite,
  listFavourites,
  listFavouritesId,
};
