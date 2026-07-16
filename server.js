const dotenv = require("dotenv");
dotenv.config();

const { connectDB } = require("./config/db");
const { createApp } = require("./app");

const port = process.env.PORT ? Number(process.env.PORT) : 5000;

async function start() {
  await connectDB();
  const app = createApp();
  app.listen(port, () => {
    process.stdout.write(`Server listening on port ${port}\n`);
  });
}

start().catch((err) => {
  process.stderr.write(`${err?.stack || err}\n`);
  process.exit(1);
});
