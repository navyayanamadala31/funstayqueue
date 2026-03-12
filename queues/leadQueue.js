const Queue = require("bull");

const leadQueue = new Queue("lead-queue", {
  redis: {
    host: "127.0.0.1",
    port: 6379
  }
});

leadQueue.on("error", (err) => {
  console.error("🔥 Queue Error:", err);
});

module.exports = leadQueue;