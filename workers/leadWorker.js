const Queue = require("bull");
const db = require("../config/db");

// create same queue used in controller
const leadQueue = new Queue("lead-queue", {
  redis: { host: "127.0.0.1", port: 6379 }
});

console.log("👷 Lead Worker started...");

leadQueue.process("create-lead", async (job) => {
  console.log("📦 Job received:", job.data);

  const {
    lead_type,
    name,
    email,
    phone_number,
    country_code,
    another_country_code,
    primarySource,
    secondarysource,
    origincity,
    destination,
    another_name,
    another_email,
    another_phone_number,
    corporate_id,
    description,
    assignedSalesId,
    assignedSalesName,
    assign_to_manager,
    managerid,
    adminAssign
  } = job.data.data;

  const destinationString = destination.join(", ");

  const query = (sql, values) => {
    return new Promise((resolve, reject) => {
      db.query(sql, values, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  };

  try {

    // 🔎 Check customer
    const customers = await query(
      "SELECT id, customer_status FROM customers WHERE phone_number = ?",
      [phone_number]
    );

    let customerId;
    let customerStatus = "new";

    if (customers.length > 0) {
      customerId = customers[0].id;
      customerStatus = customers[0].customer_status;
    } else {

      const newCustomer = await query(
        `INSERT INTO customers
        (name,email,phone_number,country_code,another_country_code,
        another_name,another_email,another_phone_number,customer_status)
        VALUES (?,?,?,?,?,?,?,?,?)`,
        [
          name,
          email,
          phone_number,
          country_code,
          another_country_code,
          another_name,
          another_email,
          another_phone_number,
          "new"
        ]
      );

      customerId = newCustomer.insertId;
    }

    // 📝 Insert Lead
    const leadResult = await query(
      `INSERT INTO addleads
      (lead_type,name,email,phone_number,country_code,another_country_code,
      primarySource,secondarysource,origincity,destination,
      another_name,another_email,another_phone_number,
      corporate_id,description,assignedSalesId,assignedSalesName,
      assign_to_manager,managerid,customerid,customer_status,adminAssign)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        lead_type,
        name,
        email,
        phone_number,
        country_code,
        another_country_code,
        primarySource,
        secondarysource,
        origincity,
        destinationString,
        another_name,
        another_email,
        another_phone_number,
        corporate_id || null,
        description,
        assignedSalesId || null,
        assignedSalesName,
        assign_to_manager,
        managerid || null,
        customerId,
        customerStatus,
        adminAssign || null
      ]
    );

    const leadId = leadResult.insertId;

    // 🔔 Insert Notification
    await query(
      `INSERT INTO notifications
      (name, managerid, employeeId, leadid, message, status)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        managerid || null,
        assignedSalesId || null,
        leadId,
        `New lead created: ${name}`,
        "unread"
      ]
    );

    console.log("✅ Lead inserted:", leadId);

    return { leadId };

  } catch (error) {
    console.error("❌ Worker error:", error);
    throw error;
  }
});


// Queue logs
leadQueue.on("completed", (job) => {
  console.log(`✅ Lead Job Completed | ID: ${job.id}`);
});

leadQueue.on("failed", (job, err) => {
  console.error(`❌ Lead Job Failed | ID: ${job.id}`);
  console.error(err);
});