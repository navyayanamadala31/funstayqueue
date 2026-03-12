// const { createBullBoard } = require("@bull-board/api");
// const { BullAdapter } = require("@bull-board/api/bullAdapter");
// const { ExpressAdapter } = require("@bull-board/express");

// const leadQueue = require("./leadQueue");
// const managerQueue = require("./managerQueue");

// const serverAdapter = new ExpressAdapter();
// serverAdapter.setBasePath("/admin/queues");

// createBullBoard({
//   queues: [
//     new BullAdapter(leadQueue),
//     new BullAdapter(managerQueue)
//   ],
//   serverAdapter,
// });

// module.exports = serverAdapter.getRouter();
const { createBullBoard } = require("@bull-board/api");
const { BullAdapter } = require("@bull-board/api/bullAdapter");
const { ExpressAdapter } = require("@bull-board/express");

const leadQueue = require("./leadQueue");


const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: [
    new BullAdapter(leadQueue),
  ],
  serverAdapter,
});

module.exports = serverAdapter.getRouter();
