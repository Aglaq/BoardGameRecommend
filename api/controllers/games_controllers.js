const authorization_token = process.env.API_KEY;
const API_URL = "https://boardgamegeek.com/xmlapi2";
import { XMLParser } from "fast-xml-parser";
import Games from "../models/games_models.js";

import * as he from "he";

he.decode("&mdash; &amp; &quot;"); // → "— & \""

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  isArray: (tagName) => ["item", "name", "link", "rank"].includes(tagName),
});

class Game {
  async getGame(req, res) {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ ok: false, error: "Invalid ID" });
    }
    try {
      const data = await fetch(API_URL + `/thing?id=${id}&stats=1`, {
        headers: { Authorization: `Bearer ${authorization_token}` },
      });

      const result = parser.parse(await data.text());
      const filtered = result.items.item[0];
      const cat_array = filtered.link.map((cat) => cat.value);
      const final_data = {
        title: he.decode(filtered.name[0].value || ""),
        year: filtered.yearpublished?.value,
        minplayers: filtered.minplayers.value,
        maxplayers: filtered.maxplayers.value,
        time: filtered.playingtime.value,
        minage: filtered.minage.value,
        averagescore: filtered.statistics.ratings.bayesaverage.value,
        rank: filtered.statistics.ratings.ranks.rank[0]?.value,
        image: filtered.image,
        miniature: filtered.thumbnail,
        description: he.decode(filtered.description || ""),
        complexity: filtered.statistics.ratings.averageweight.value,
        categories: cat_array,
      };
      // res.json({ data: result.items.item });
      res.json({ ok: true, data: final_data });
    } catch (error) {
      console.log(error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }

  async getRandomGame(req, res) {
    try {
      const [random_game] = await Games.aggregate([
        { $match: { rank: { $ne: null } } },
        { $sample: { size: 1 } },
      ]);
      res.json({ ok: true, data: { id: random_game.bgg_id } });
    } catch (error) {
      console.log(error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }

  async getHot(req, res) {
    console.log(
      "token loaded:",
      Boolean(process.env.API_KEY),
      Boolean(authorization_token),
    );
    try {
      const response = await fetch(API_URL + "/hotness", {
        headers: { Authorization: `Bearer ${authorization_token}` },
      });
      const xml = await response.text();
      const parsed = parser.parse(xml);
      const games = parsed.items.item;
      let hot_games = [];
      for (let i = 0; i < 12; i++) {
        let element = {
          title: he.decode(games[i].name[0].value || ""),
          year: games[i].yearpublished?.value,
          miniature: games[i].thumbnail.value,
          id: games[i].id,
        };
        hot_games.push(element);
      }
      res.json({ ok: true, data: hot_games });
    } catch (error) {
      console.log(error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }

  async searchByName(req, res) {
    try {
      const query = String(req.query.query ?? "").trim();
      if (!query) {
        return res.status(400).json({ ok: false, message: "Missing query" });
      }

      const searchResponse = await fetch(
        API_URL + `/search?query=${encodeURIComponent(query)}&type=boardgame`,
        { headers: { Authorization: `Bearer ${authorization_token}` } },
      );
      const parsed = parser.parse(await searchResponse.text());
      const foundIds = (parsed.items?.item ?? []).map((i) => Number(i.id));

      if (foundIds.length === 0) {
        return res.status(200).json({ ok: true, data: [] });
      }

      const ranked = await Games.find({
        bgg_id: { $in: foundIds },
        rank: { $ne: null },
      })
        .select("bgg_id")
        .sort({ rank: 1 })
        .limit(20)
        .lean();

      if (ranked.length === 0) {
        return res.status(200).json({ ok: true, data: [] });
      }

      const ids = ranked.map((g) => g.bgg_id);

      const data = await fetch(API_URL + `/thing?id=${ids.join(",")}`, {
        headers: { Authorization: `Bearer ${authorization_token}` },
      });
      const result = parser.parse(await data.text());
      const items = result.items?.item ?? [];

      const games = items.map((g) => ({
        title: he.decode(g.name[0].value || ""),
        year: g.yearpublished?.value,
        miniature: g.thumbnail,
        id: g.id,
      }));

      const order = ids.map(String);
      games.sort(
        (a, b) => order.indexOf(String(a.id)) - order.indexOf(String(b.id)),
      );

      res.status(200).json({ ok: true, data: games });
    } catch (error) {
      console.log(error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }

  async searchGames(req, res) {
    try {
      const complexityLow = parseFloat(req.body.complexityLow);
      const complexityHigh = parseFloat(req.body.complexityHigh);
      const playTimeLow = parseFloat(req.body.playTimeLow);
      const playTimeHigh = parseFloat(req.body.playTimeHigh);
      const numberOfPlayers = parseFloat(req.body.numberOfPlayers);
      const nums = [
        complexityLow,
        complexityHigh,
        playTimeLow,
        playTimeHigh,
        numberOfPlayers,
      ];
      if (nums.some(Number.isNaN)) {
        return res
          .status(400)
          .json({ ok: false, message: "Invalid filter values" });
      }
      let filter = {
        rank: { $ne: null },
        complexity: {
          $exists: true,
          $ne: null,
          $gte: complexityLow,
          $lte: complexityHigh,
        },
        time: {
          $exists: true,
          $ne: null,
          $gte: playTimeLow,
          $lte: playTimeHigh,
        },
        minplayers: { $lte: numberOfPlayers },
        maxplayers: { $gte: numberOfPlayers },
      };

      const games = await Games.find(filter)
        .select("bgg_id")
        .sort({ rank: 1 })
        .limit(20)
        .lean();
      if (games.length === 0) {
        return res.status(200).json({ ok: true, data: [] });
      }
      const ids = games.map((g) => g.bgg_id).join(",");
      const data = await fetch(API_URL + `/thing?id=${ids}&stats=1`, {
        headers: { Authorization: `Bearer ${authorization_token}` },
      });
      const result = parser.parse(await data.text());
      const filtered = result.items.item;
      let filtered_games = [];
      for (let i = 0; i < filtered.length; i++) {
        let element = {
          title: he.decode(filtered[i].name[0].value || ""),
          year: filtered[i].yearpublished?.value,
          miniature: filtered[i].thumbnail,
          id: filtered[i].id,
        };
        filtered_games.push(element);
      }
      const order = games.map((g) => String(g.bgg_id));

      filtered_games.sort(
        (a, b) => order.indexOf(String(a.id)) - order.indexOf(String(b.id)),
      );
      res.status(200).json({ ok: true, data: filtered_games });
    } catch (error) {
      console.log(error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }
}

const gameController = new Game();
export default gameController;
