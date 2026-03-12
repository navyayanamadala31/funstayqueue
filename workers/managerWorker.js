const Queue = require("bull");
const db = require("../config/db");

const managerQueue = new Queue("manager-assign-queue", {
  redis: {
    host: "127.0.0.1",
    port: 6379
  }
});

managerQueue.process("assign-manager", async (job) => {
  const { leadid, userId } = job.data;

  return new Promise((resolve, reject) => {
    const query = `
      UPDATE addleads 
      SET managerassign = ?, 
          assignedSalesId = NULL, 
          assignedSalesName = NULL,
          adminAssign = NULL
      WHERE leadid = ?
    `;

    db.query(query, [userId, leadid], (err, result) => {
      if (err) return reject(err);
      if (result.affectedRows === 0)
        return reject(new Error("Lead not found"));

      resolve({ leadid, userId });
    });
  });
});

/* 🔍 Logs (recommended) */
managerQueue.on("completed", (job) => {
  console.log(`✅ Manager assigned | Job ID: ${job.id}`);
});

managerQueue.on("failed", (job, err) => {
  console.error(`❌ Manager assignment failed | Job ID: ${job.id}`, err.message);
});

module.exports = managerQueue;
