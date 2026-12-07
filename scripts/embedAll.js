require("dotenv").config();
const mongoose = require("mongoose");
const Games = require("../models/games_models.js");
const { buildText } = require("./embeddingText.js");
const { getEmbeddings } = require("./embedding_controllers.js");

const LIMIT = 2000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await mongoose.connect(process.env.MONGO); // same as in your test script

  const query = Games.find({
    isExpansion: false,
    rank: { $ne: null },
    description: { $nin: [null, ""] },
    embedding: { $exists: false },
  })
    .sort({ rank: 1 })
    .select("bgg_id title description categories");

  if (LIMIT > 0) query.limit(LIMIT);
  const games = await query.lean();
  console.log("games to do:", games.length);

  for (let i = 0; i < games.length; i += 20) {
    const batch = games.slice(i, i + 20);
    const texts = batch.map(buildText);
    const vectors = await getEmbeddings(texts);

    await Games.bulkWrite(
      batch.map((g, j) => ({
        updateOne: {
          filter: { _id: g._id },
          update: { $set: { text: texts[j], embedding: vectors[j] } },
        },
      })),
    );

    console.log("done:", Math.min(i + 20, games.length));
    await sleep(15000); // short pause so the free API does not complain
  }

  await mongoose.disconnect();
}

main();
