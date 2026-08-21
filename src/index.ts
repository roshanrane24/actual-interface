import express from "express";
import routes from "./routes/index.js";
import actualAPI from "./actual/index.js";
import logger from "./utils/logger.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use("/api", routes);

app.get("/", (req, res) => {
  res.send("Actual Budget Interface API is running");
});

app.listen(port, async () => {
  logger.info(`Server is running on port ${port}`);
  try {
    await actualAPI.init();
  } catch (error) {
    logger.warn(
      "Actual API background initialization deferred or waiting for connection:",
      error,
    );
  }
});

export default app;
