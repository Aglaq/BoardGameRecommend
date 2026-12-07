import express from "express";
const app = express();
import "dotenv/config";
const port = process.env.port || 3040;

//================ Enabling express to use body of the request ================================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
//================ CORS ================================
import cors from "cors";
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Requested-With",
    ],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);
// =============== DATABASE CONNECTION =====================
import mongoose from "mongoose";
// to print incoming requests from mongoose in the terminal
mongoose.set("debug", true);
async function connecting() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to the DB");
  } catch (error) {
    console.log(
      "ERROR: Seems like your DB is not running, please start it up !!!",
    );
  }
}
connecting();

// =============== ROUTES ==============================
import usersRoutes from "./routes/users_routes.js";
import gamesRoutes from "./routes/games_routes.js";
import favouritesRoutes from "./routes/favourites_routes.js";

app.use("/api/users", usersRoutes);
app.use("/api/games", gamesRoutes);
app.use("/api/favourites", favouritesRoutes);
// app.use("/import", require("./controllers/games_to_DB"));
// =============== START SERVER =====================
// Export the Express API to be available for the serverless function handler
export default app;

// And for development only start the server if we're not in a serverless environment
// This will only happen locally in development mode
if (process.env.NODE_ENV !== "production") {
  // Serve static files from the dist directory
  app.use(express.static("dist"));
  // Serve index.html for all other requests
  app.get("/{*splat}", (req, res) => {
    res.sendFile(__dirname + "/dist/index.html");
  });
  // Start the server
  app.listen(port, () => console.log("🚀 Listening on port: " + port + " 🚀"));
}
