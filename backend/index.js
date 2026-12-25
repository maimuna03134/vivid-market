require("dotenv").config();
const express = require("express");
const cors = require("cors");

require("./src/config/firebaseAdmin");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/", require("./src/routes/userRoutes"));
app.use("/", require("./src/routes/productRoutes"));

app.get("/", (req, res) => {
    res.send("Vivid Market server is running");
});

app.listen(port, () => {
    console.log(`Vivid Market server listening on port ${port}`);
});