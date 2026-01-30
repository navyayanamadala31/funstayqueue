const express = require('express');
const router = express.Router();
const db = require('../config/db');



router.get("/data-admin", (req, res) => {
    const query = `
    SELECT a.*, 
           t.destination AS travel_destination,
           t.quotation_id, 
           t.created_at AS travel_created_at, 
           t.origincity AS travel_origincity, 
           t.start_date, 
           t.end_date, 
           t.duration, 
           t.adults_count, 
           t.children_count, 
           t.child_ages, 
           t.approx_budget, 
           t.description AS travel_description,
           t.email_sent
    FROM addleads a
    LEFT JOIN travel_opportunity t 
        ON a.leadid = t.leadid
    WHERE 
        a.archive IS NULL
        AND a.adminAssign != 'admin'
        AND a.status = 'opportunity'
    ORDER BY t.leadid DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("Error fetching data: ", err);
            return res.status(500).json({ error: "Database query failed" });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: "No data found" });
        }
        res.json(results);
    });
});





module.exports = router;