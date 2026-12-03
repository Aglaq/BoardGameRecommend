require("dotenv").config();
const mongoose = require("mongoose");
const Games = require("../models/games_models.js");
const { buildText } = require("./embeddingText.js");
const { getEmbeddings } = require("./embeding_controllers.js");

async function main() {
  await mongoose.connect(process.env.MONGO); // your real connection setup

  const games = await Games.find({ bgg_id: { $in: [342942, 224517] } }).lean();
  const texts = games.map(buildText);
  const vectors = await getEmbeddings(texts);

  console.log("count:", vectors.length);
  console.log("length of one vector:", vectors[0].length); // should be 768
  console.log("first numbers:", vectors[0].slice(0, 5));

  await mongoose.disconnect();
}

main();
