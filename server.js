require("dotenv").config();
const express = require("express");
const connectDB = require("./src/utils/db");
const cors = require("cors");
const authRoute = require("./src/routes/auth.route");
const testRoute = require("./src/routes/test.route"); 
const favoritesRoute = require("./src/routes/favorites.route")
const searchRoute = require("./src/routes/search.routes")
const historyRoute = require("./src/routes/history.route")
const app = express();

app.use(cors());
app.use(express.json()); 

connectDB();

app.use("/auth", authRoute);
app.use("/favorites", favoritesRoute);
app.use("/search", searchRoute)
app.use("/", testRoute);
app.use("/history", historyRoute)
// console.log("JWT Secret loaded:", process.env.JWT_SECRET);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
