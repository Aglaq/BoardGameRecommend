const mongoose = require("mongoose");

const favouritesSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  game_id: { type: Number, required: true },
});

favouritesSchema.index({ user_id: 1, game_id: 1 }, { unique: true });

module.exports = mongoose.model("favourites", favouritesSchema);
