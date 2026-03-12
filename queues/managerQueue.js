const Queue = require("bull");

const managerQueue = new Queue("manager-assign-queue", {
  redis: {
    host: "127.0.0.1",
    port: 6379
  }
});

module.exports = managerQueue;
