
const express = require("express");
const sql = require("mssql");
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('../frontend'));

// Database Configuration
const config = {
  user: 'sa',
  password: 'judy2006',
  server: 'JUDY2006',
  database: 'ayza_atgawez',
  options: {
    trustServerCertificate: true,
    instanceName: 'SQLEXPRESS'
  }
};

// Connect to SQL Server
sql.connect(config)
  .then(() => console.log("DB connected successfully"))
  .catch(err => console.error("Database Connection Error: ", err));

/* ================= PRE-DEFINED QUERIES (For Index Page) ================= */
const queries = {
  // -------- GUEST LIST (8 QUERIES) --------
  q2_guest_rsvp_summary: `SELECT bride_id, rsvp_status, COUNT(guest_id) AS guest_sum FROM dbo.Guest GROUP BY bride_id, rsvp_status`,
  q3_guest_high_volume: `SELECT bride_id, COUNT(*) AS total_confirmed FROM dbo.Guest WHERE rsvp_status = 'CONFIRMED' GROUP BY bride_id HAVING COUNT(*) > 200`,
  q4_guest_no_confirmed: `SELECT E.name, E.email, E.phone_number FROM dbo.EndUser E JOIN dbo.Bride B ON E.user_id = B.bride_id LEFT JOIN dbo.Guest G ON B.bride_id = G.bride_id AND G.rsvp_status = 'CONFIRMED' WHERE G.guest_id IS NULL`,
  q5_guest_non_responders: `SELECT * FROM dbo.Bride B WHERE (SELECT COUNT(*) FROM dbo.Guest G WHERE G.bride_id = B.bride_id AND G.rsvp_status = 'PENDING') > (B.total_guest_count / 2)`,
  q6_guest_master_report: `SELECT E.name AS Bride_Name, B.wedding_date, G.name AS Guest_Name, G.rsvp_status, G.email AS Guest_Email FROM dbo.EndUser E JOIN dbo.Bride B ON E.user_id = B.bride_id JOIN dbo.Guest G ON B.bride_id = G.bride_id WHERE G.rsvp_status <> 'DECLINED' ORDER BY B.wedding_date ASC`,
  q7_guest_progress_analysis: `SELECT E.name, B.planning_progress, B.total_guest_count, COUNT(G.guest_id) AS actual_entries FROM dbo.EndUser E JOIN dbo.Bride B ON E.user_id = B.bride_id LEFT JOIN dbo.Guest G ON B.bride_id = G.bride_id GROUP BY E.name, B.planning_progress, B.total_guest_count`,
  q8_guest_outreach_list: `SELECT E.name AS Bride_Name, E.phone_number AS Bride_Phone, G.name AS Guest_Name FROM dbo.EndUser E JOIN dbo.Bride B ON E.user_id = B.bride_id JOIN dbo.Guest G ON B.bride_id = G.bride_id WHERE G.email IS NULL OR G.email = ''`,
  q9_guest_cost_estimation: `SELECT bride_id, COUNT(guest_id) AS Confirmed_Attendees, COUNT(guest_id) * 500 AS Estimated_Catering_Cost FROM dbo.Guest WHERE rsvp_status = 'CONFIRMED' GROUP BY bride_id`,

  // -------- VENDORS & APPOINTMENTS (9 QUERIES) --------
  q1_vendor_booking_count: `SELECT V.vendor_id, E.name AS vendor_name, COUNT(A.appointment_id) AS total_appointments FROM dbo.Vendor V JOIN dbo.EndUser E ON E.user_id = V.vendor_id LEFT JOIN dbo.Appointment A ON A.vendor_id = V.vendor_id GROUP BY V.vendor_id, E.name ORDER BY total_appointments DESC`,
  q2_vendor_no_appointments: `SELECT V.vendor_id, E.name AS vendor_name, V.service_category FROM dbo.Vendor V JOIN dbo.EndUser E ON E.user_id = V.vendor_id LEFT JOIN dbo.Appointment A ON V.vendor_id = A.vendor_id WHERE A.appointment_id IS NULL`,
  q3_vendor_appointment_report: `SELECT A.appointment_id, EB.name AS bride_name, EV.name AS vendor_name, V.service_category, T.slot_date, T.start_time, T.end_time FROM dbo.Appointment A JOIN dbo.Bride B ON A.bride_id = B.bride_id JOIN dbo.EndUser EB ON EB.user_id = B.bride_id JOIN dbo.Vendor V ON A.vendor_id = V.vendor_id JOIN dbo.EndUser EV ON EV.user_id = V.vendor_id JOIN dbo.TimeSlot T ON A.slot_id = T.slot_id ORDER BY T.slot_date`,
  q4_vendor_rating_summary: `SELECT V.vendor_id, E.name AS vendor_name, COUNT(R.review_id) AS review_count, AVG(R.rating_score) AS avg_rating, MIN(R.rating_score) AS min_rating, MAX(R.rating_score) AS max_rating FROM dbo.Vendor V JOIN dbo.EndUser E ON E.user_id = V.vendor_id LEFT JOIN dbo.Review R ON R.vendor_id = V.vendor_id GROUP BY V.vendor_id, E.name`,
  q5_vendor_unused_slots: `SELECT V.vendor_id, E.name AS vendor_name, COUNT(T.slot_id) AS available_slots FROM dbo.Vendor V JOIN dbo.EndUser E ON E.user_id = V.vendor_id LEFT JOIN dbo.TimeSlot T ON T.vendor_id = V.vendor_id LEFT JOIN dbo.Appointment A ON T.slot_id = A.slot_id WHERE A.appointment_id IS NULL GROUP BY V.vendor_id, E.name ORDER BY available_slots DESC`,
  q6_vendor_multi_booking_brides: `SELECT A.bride_id, E.name AS bride_name, COUNT(A.appointment_id) AS appointment_count FROM dbo.Appointment A JOIN dbo.EndUser E ON E.user_id = A.bride_id GROUP BY A.bride_id, E.name HAVING COUNT(A.appointment_id) > 1`,
  q7_vendor_update_avg_rating: `UPDATE V SET average_rating = (SELECT AVG(R.rating_score) FROM dbo.Review R WHERE R.vendor_id = V.vendor_id) FROM dbo.Vendor V; SELECT 'Average ratings updated' as Status`,
  q8_vendor_mark_booked_slots: `UPDATE T SET slot_status = 'BOOKED' FROM dbo.TimeSlot T WHERE EXISTS (SELECT 1 FROM dbo.Appointment A WHERE A.slot_id = T.slot_id); SELECT 'Time slots updated' as Status`,
  q9_vendor_revenue_est: `SELECT V.vendor_id, E.name AS vendor_name, SUM(W.cost) AS estimated_revenue FROM dbo.Vendor V JOIN dbo.EndUser E ON E.user_id = V.vendor_id JOIN dbo.WeddingListItem W ON W.vendor_name = E.name WHERE W.booking_status IN ('BOOKED', 'PAID') GROUP BY V.vendor_id, E.name`,

  // -------- GEHAZ ITEMS (10 QUERIES) --------
  q1_gehaz_budget_comparison: `SELECT B.bride_id, E.name AS bride_name, B.gehaz_budget, COALESCE(SUM(GI.cost), 0) AS total_gehaz_spent, (B.gehaz_budget - COALESCE(SUM(GI.cost), 0)) AS remaining_budget FROM dbo.Bride B JOIN dbo.EndUser E ON E.user_id = B.bride_id LEFT JOIN dbo.GehazItem GI ON GI.bride_id = B.bride_id GROUP BY B.bride_id, E.name, B.gehaz_budget`,
  q2_gehaz_category_spending: `SELECT GI.bride_id, GI.category, COUNT(*) AS item_count, SUM(GI.cost) AS category_total_cost, AVG(GI.cost) AS avg_item_cost FROM dbo.GehazItem GI GROUP BY GI.bride_id, GI.category ORDER BY GI.bride_id, category_total_cost DESC`,
  q3_gehaz_expensive_relative: `SELECT GI.bride_id, GI.item_id, GI.item_name, GI.category, GI.gehaz_status, GI.cost FROM dbo.GehazItem GI WHERE GI.cost > (SELECT AVG(GI2.cost) FROM dbo.GehazItem GI2 WHERE GI2.bride_id = GI.bride_id) ORDER BY GI.bride_id, GI.cost DESC`,
  q4_gehaz_max_cost_category: `SELECT GI.bride_id, GI.category, GI.item_id, GI.item_name, GI.cost FROM dbo.GehazItem GI WHERE GI.cost = (SELECT MAX(GI2.cost) FROM dbo.GehazItem GI2 WHERE GI2.bride_id = GI.bride_id AND GI2.category = GI.category) ORDER BY GI.bride_id, GI.category`,
  q5_gehaz_over_budget_flags: `SELECT B.bride_id, E.name AS bride_name, B.gehaz_budget, COALESCE(SUM(GI.cost),0) AS total_gehaz_spent, (COALESCE(SUM(GI.cost),0) - B.gehaz_budget) AS over_budget_by FROM dbo.Bride B JOIN dbo.EndUser E ON E.user_id = B.bride_id LEFT JOIN dbo.GehazItem GI ON GI.bride_id = B.bride_id GROUP BY B.bride_id, E.name, B.gehaz_budget HAVING COALESCE(SUM(GI.cost),0) > B.gehaz_budget ORDER BY over_budget_by DESC`,
  q6_gehaz_not_purchased_list: "SELECT GI.bride_id, E.name AS bride_name, GI.item_id, GI.item_name, PIC.pending_items_count FROM dbo.GehazItem GI JOIN dbo.Bride B ON B.bride_id = GI.bride_id JOIN dbo.EndUser E ON E.user_id = B.bride_id JOIN (SELECT bride_id, COUNT(*) AS pending_items_count FROM dbo.GehazItem WHERE gehaz_status = 'Not Purchased' GROUP BY bride_id) PIC ON PIC.bride_id = GI.bride_id WHERE GI.gehaz_status = 'Not Purchased' ORDER BY GI.bride_id, GI.category, GI.cost DESC",
  q7_gehaz_update_progress: `UPDATE B SET B.gehaz_items_progress = (SELECT CASE WHEN COUNT(*) = 0 THEN 0 ELSE CAST(ROUND(100.0 * SUM(CASE WHEN GI.gehaz_status = 'Purchased' THEN 1 ELSE 0 END) / COUNT(*),0) AS INT) END FROM dbo.GehazItem GI WHERE GI.bride_id = B.bride_id) FROM dbo.Bride B; SELECT 'Gehaz progress updated' as Status`,
  q8_gehaz_top_10_expensive: `SELECT TOP 10 GI.item_id, GI.item_name, GI.cost, B.bride_id, E.name AS bride_name FROM dbo.GehazItem GI JOIN dbo.Bride B ON B.bride_id = GI.bride_id JOIN dbo.EndUser E ON E.user_id = B.bride_id ORDER BY GI.cost DESC`,
  q9_gehaz_essential_progress: "SELECT B.bride_id, COUNT(CASE WHEN GI.category = 'Essential' THEN 1 END) AS total_essential_items, SUM(CASE WHEN GI.category = 'Essential' AND GI.gehaz_status = 'Purchased' THEN 1 ELSE 0 END) AS purchased_essential_items, CAST(ROUND(100.0 * SUM(CASE WHEN GI.category = 'Essential' AND GI.gehaz_status = 'Purchased' THEN 1 ELSE 0 END) / COALESCE(COUNT(CASE WHEN GI.category = 'Essential' THEN 1 END),0),0) AS INT) AS essential_progress_percentage FROM dbo.Bride B LEFT JOIN dbo.GehazItem GI ON GI.bride_id = B.bride_id GROUP BY B.bride_id",
   q10_gehaz_essential_remaining: `SELECT B.bride_id, COUNT(GI.item_id) AS remaining_essential_items FROM dbo.Bride B LEFT JOIN dbo.GehazItem GI ON GI.bride_id = B.bride_id AND GI.category = 'Essential' AND GI.gehaz_status = 'Not Purchased' GROUP BY B.bride_id`,

  // -------- REVIEWS (7 QUERIES) --------
  q1_review_high_feedback: `SELECT vendor_id, COUNT(review_id) AS total_reviews FROM dbo.Review GROUP BY vendor_id HAVING COUNT(review_id) > 5`,
  q2_review_above_platform_avg: `SELECT vendor_id, AVG(rating_score) AS vendor_avg_rating FROM dbo.Review GROUP BY vendor_id HAVING AVG(rating_score) > (SELECT AVG(rating_score) FROM dbo.Review)`,
  q3_review_active_brides: `SELECT bride_id, COUNT(review_id) AS review_count FROM dbo.Review GROUP BY bride_id HAVING COUNT(review_id) > (SELECT AVG(review_count) FROM (SELECT COUNT(review_id) AS review_count FROM dbo.Review GROUP BY bride_id) AS AvgReviews)`,
  q4_review_positive_keywords: `SELECT review_id, vendor_id, bride_id, rating_score, text FROM dbo.Review WHERE text LIKE '%good%' OR text LIKE '%great%'`,
  q5_review_vendor_details: `SELECT V.vendor_id, V.service_category, R.rating_score, R.text, B.bride_id FROM dbo.Review R JOIN dbo.Vendor V ON R.vendor_id = V.vendor_id JOIN dbo.Bride B ON R.bride_id = B.bride_id`,
  q6_review_bride_categories: `SELECT B.bride_id, V.service_category, R.rating_score, R.date_submitted FROM dbo.Bride B JOIN dbo.Review R ON B.bride_id = R.bride_id JOIN dbo.Vendor V ON R.vendor_id = V.vendor_id`,
  q7_review_low_rating_flags: `SELECT DISTINCT vendor_id FROM dbo.Review WHERE vendor_id IN (SELECT vendor_id FROM dbo.Review WHERE rating_score <= 2)`,
  
  // -------- WEDDING CHECKLIST (6 QUERIES) --------
   q1_checklist_view: `SELECT checklist_id, vendor_category, vendor_name, cost, booking_status FROM dbo.WeddingListItem ORDER BY vendor_category`,
  
  q2_checklist_progress: `SELECT W.bride_id, CAST(COUNT(CASE WHEN booking_status IN ('BOOKED','PAID') THEN 1 END) * 100.0 / NULLIF(COUNT(*),0) AS DECIMAL(5,2)) AS progress_percentage FROM dbo.WeddingListItem W GROUP BY W.bride_id`,
  
  q3_checklist_budget_summary: `SELECT B.bride_id, B.wedding_budget AS total_budget, ISNULL(SUM(CASE WHEN W.booking_status = 'PAID' THEN W.cost ELSE 0 END),0) AS spent_money, B.wedding_budget - ISNULL(SUM(CASE WHEN W.booking_status = 'PAID' THEN W.cost ELSE 0 END),0) AS remaining_budget FROM dbo.Bride B LEFT JOIN dbo.WeddingListItem W ON B.bride_id = W.bride_id GROUP BY B.bride_id, B.wedding_budget`,

  q4_checklist_exceeding_budget: `SELECT B.bride_id, B.wedding_budget, SUM(W.cost) AS total_spent FROM dbo.Bride B JOIN dbo.WeddingListItem W ON B.bride_id = W.bride_id WHERE W.booking_status = 'PAID' GROUP BY B.bride_id, B.wedding_budget HAVING SUM(W.cost) > B.wedding_budget`,
  q5_checklist_pending_items: `SELECT bride_id, vendor_category, vendor_name, cost, booking_status FROM dbo.WeddingListItem WHERE booking_status IN ('PENDING','CANCELLED') ORDER BY bride_id, vendor_category`,
  q6_checklist_category_costs: `SELECT bride_id, vendor_category, SUM(cost) AS total_category_cost FROM dbo.WeddingListItem WHERE booking_status IN ('BOOKED','PAID') GROUP BY bride_id, vendor_category ORDER BY bride_id, total_category_cost DESC`,


};
/* ================= READ ENDPOINTS ================= */

// Execute specific query key
app.get("/api/query/:key", async (req, res) => {
  const query = queries[req.params.key];
  if (!query) return res.status(400).json({ error: "Invalid query key" });
  try {
    const result = await sql.query(query);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get all brides for selector
app.get("/api/brides", async (req, res) => {
  try {
    const result = await sql.query(`
      SELECT E.user_id as bride_id, E.name, E.email, E.phone_number, B.wedding_date 
      FROM dbo.EndUser E JOIN dbo.Bride B ON E.user_id = B.bride_id`);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get all vendors for selector
app.get("/api/vendors", async (req, res) => {
  try {
    const result = await sql.query(`
      SELECT E.user_id as vendor_id, E.name, V.service_category 
      FROM dbo.EndUser E JOIN dbo.Vendor V ON E.user_id = V.vendor_id`);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// server.js - CORRECTED
app.put('/api/update/TimeSlot/slot_id/:id', async (req, res) => {
  const { slot_status } = req.body;
  const slot_id = req.params.id;

  try {
    // Create a new request using the 'sql' object, not 'db'
    const request = new sql.Request();
    request.input("status", sql.VarChar, slot_status);
    request.input("id", sql.VarChar, slot_id);
    
    await request.query(`UPDATE dbo.TimeSlot SET slot_status = @status WHERE slot_id = @id`);
    res.send({ success: true });
  } catch (err) {
    console.error("Update Slot Error:", err);
    res.status(500).send(err.message);
  }
});


// Fetch table data filtered by Bride or Vendor
app.get("/api/table/:table/:type/:id", async (req, res) => {
  const { table, type, id } = req.params;
  const idColumn = type === 'bride' ? 'bride_id' : 'vendor_id';
  try {
    const result = await sql.query(`SELECT * FROM dbo.${table} WHERE ${idColumn} = '${id}'`);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* ================= DYNAMIC CRUD ENDPOINTS (New) ================= */

// Generic Insert
app.post("/api/insert/:table", async (req, res) => {
  const { table } = req.params;
  const data = req.body;

  try {
    const columns = Object.keys(data).join(",");
    const values = Object.values(data)
      .map(v => typeof v === "string" ? `'${v}'` : v)
      .join(",");

    const result = await sql.query(
      `INSERT INTO dbo.${table} (${columns}) VALUES (${values})`
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(400).send("Insert failed");
    }

    res.send(`${table} record added successfully`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});


// Generic Update
app.put("/api/update/:table/:pkField/:pkValue", async (req, res) => {
  const { table, pkField, pkValue } = req.params;
  const data = req.body;

  try {
    const updates = Object.entries(data)
      .map(([k, v]) =>
        typeof v === "string" ? `${k}='${v}'` : `${k}=${v}`
      )
      .join(",");

    const result = await sql.query(
      `UPDATE dbo.${table} SET ${updates} WHERE ${pkField}='${pkValue}'`
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).send("No rows updated (ID not found)");
    }

    res.send(`${table} updated successfully`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});


// Generic Delete
app.delete("/api/delete/:table/:pkField/:pkValue", async (req, res) => {
  const { table, pkField, pkValue } = req.params;

  try {
    const result = await sql.query(
      `DELETE FROM dbo.${table} WHERE ${pkField}='${pkValue}'`
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).send("Nothing deleted");
    }

    res.send(`Record deleted from ${table}`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});
app.delete("/api/bride/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await sql.query(`DELETE FROM dbo.Guest WHERE bride_id='${id}'`);
    await sql.query(`DELETE FROM dbo.GehazItem WHERE bride_id='${id}'`);
    await sql.query(`DELETE FROM dbo.WeddingListItem WHERE bride_id='${id}'`);
    await sql.query(`DELETE FROM dbo.Bride WHERE bride_id='${id}'`);
    await sql.query(`DELETE FROM dbo.EndUser WHERE user_id='${id}'`);

    res.send("Bride and related data deleted");
  } catch (err) {
    res.status(500).send(err.message);
  }
});


/* ================= SPECIAL ACTIONS ================= */


// Create Bride with corrected auto-ID logic and password field
app.post("/api/bride", async (req, res) => {
  console.log("BRIDE BODY:", req.body);

  const {
    name,
    email,
    phone,
    password,
    wedding_date,
    gehaz_budget,
    total_guest_count
  } = req.body;

  // validation 
  if (!name || !email || !password || !wedding_date) {
    return res.status(400).send("Missing required fields");
  }

  try {
    // Generate next bride ID 
    const idResult = await sql.query(`
      SELECT ISNULL(MAX(CAST(SUBSTRING(user_id, 4, 10) AS INT)), 0) + 1 AS nextId
      FROM dbo.EndUser
      WHERE user_id LIKE 'U_B%'
    `);

    const nextNum = idResult.recordset[0].nextId;
    const newId = `U_B${nextNum < 10 ? "0" + nextNum : nextNum}`;

    // Insert into EndUser 
    const endUserRequest = new sql.Request();
    endUserRequest.input("user_id", sql.VarChar, newId);
    endUserRequest.input("name", sql.VarChar, name);
    endUserRequest.input("email", sql.VarChar, email);
    endUserRequest.input("phone", sql.VarChar, phone || "");
    endUserRequest.input("password", sql.VarChar, password);

    await endUserRequest.query(`
      INSERT INTO dbo.EndUser (user_id, name, email, phone_number, password)
      VALUES (@user_id, @name, @email, @phone, @password)
    `);

    // Insert into Bride 
    const brideRequest = new sql.Request();
    brideRequest.input("bride_id", sql.VarChar, newId);
    brideRequest.input("wedding_date", sql.Date, wedding_date);
    brideRequest.input("gehaz_budget", sql.Int, gehaz_budget || 0);
    brideRequest.input("total_guest_count", sql.Int, total_guest_count || 0);

    await brideRequest.query(`
      INSERT INTO dbo.Bride (
        bride_id,
        wedding_date,
        gehaz_budget,
        total_guest_count,
        planning_progress,
        gehaz_items_progress
      )
      VALUES (
        @bride_id,
        @wedding_date,
        @gehaz_budget,
        @total_guest_count,
        0,
        0
      )
    `);

    res.send(`Bride created successfully with ID: ${newId}`);
  } catch (err) {
    console.error("CREATE BRIDE ERROR:", err);
    res.status(500).send("Database Error: " + err.message);
  }
});

// Master Report
app.get("/api/report/master", async (req, res) => {
  try {
    const result = await sql.query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.Bride) AS Total_Brides,
        (SELECT COUNT(*) FROM dbo.Vendor) AS Total_Vendors,
        (SELECT AVG(ISNULL(average_rating,0)) FROM dbo.Vendor) AS Avg_Vendor_Rating,
        (SELECT MAX(guest_count)
           FROM (SELECT COUNT(*) AS guest_count FROM dbo.Guest GROUP BY bride_id) AS G) AS Highest_Guest_Count,
        (SELECT MAX(total_appointments)
           FROM (SELECT COUNT(*) AS total_appointments FROM dbo.Appointment GROUP BY vendor_id) AS V) AS Highest_Vendor_Booking,
        (SELECT MAX(cost) FROM dbo.GehazItem) AS Highest_Gehaz_Item_Cost,
        (SELECT AVG(gehaz_budget) FROM dbo.Bride) AS Avg_Bride_Gehaz_Budget,
        (SELECT MAX(wedding_budget) FROM dbo.Bride) AS Highest_Wedding_Budget,
        (SELECT AVG(wedding_budget) FROM dbo.Bride) AS Avg_Wedding_Budget
    `);

    console.log("NODE FETCH RESULT:", result.recordset);
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/bride/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await sql.query(`
      SELECT E.user_id AS bride_id, E.name, E.email, E.phone_number,
             B.wedding_date, B.gehaz_budget, B.total_guest_count
      FROM dbo.EndUser E
      JOIN dbo.Bride B ON E.user_id = B.bride_id
      WHERE E.user_id = '${id}'
    `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Bride not found" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// ================= VENDOR CREATION =================
app.post("/api/vendor", async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    service_category,
    vendor_description,
    cardholder_name,
    card_number,
    exp_date,
    cvv
  } = req.body;

  // Validation
  if (!name || !email || !password || !service_category) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    //  Generate next vendor ID (U_V01, U_V02, ...)
    const idResult = await sql.query(`
      SELECT ISNULL(MAX(CAST(SUBSTRING(user_id, 4, 10) AS INT)), 0) + 1 AS nextId
      FROM dbo.EndUser
      WHERE user_id LIKE 'U_V%'
    `);

    const nextNum = idResult.recordset[0].nextId;
    const vendorId = `U_V${nextNum < 10 ? "0" + nextNum : nextNum}`;

    // Insert into EndUser (parent)
    const endUserReq = new sql.Request();
    endUserReq.input("user_id", sql.VarChar, vendorId);
    endUserReq.input("name", sql.VarChar, name);
    endUserReq.input("email", sql.VarChar, email);
    endUserReq.input("phone", sql.VarChar, phone || "");
    endUserReq.input("password", sql.VarChar, password);

    await endUserReq.query(`
      INSERT INTO dbo.EndUser (user_id, name, email, phone_number, password)
      VALUES (@user_id, @name, @email, @phone, @password)
    `);

    // Insert into Vendor (subtype)
    const vendorReq = new sql.Request();
    vendorReq.input("vendor_id", sql.VarChar, vendorId);
    vendorReq.input("service_category", sql.VarChar, service_category);
    vendorReq.input("vendor_description", sql.VarChar, vendor_description || "");
    vendorReq.input("cardholder_name", sql.VarChar, cardholder_name || "");
    vendorReq.input("card_number", sql.VarChar, card_number || "");
    vendorReq.input("exp_date", sql.VarChar, exp_date || "");
    vendorReq.input("cvv", sql.VarChar, cvv || "");

    await vendorReq.query(`
      INSERT INTO dbo.Vendor (
        vendor_id,
        service_category,
        average_rating,
        vendor_description,
        vendor_status,
        cardholder_name,
        card_number,
        exp_date,
        cvv
      )
      VALUES (
        @vendor_id,
        @service_category,
        0,
        @vendor_description,
        'ACTIVE',
        @cardholder_name,
        @card_number,
        @exp_date,
        @cvv
      )
    `);

    // IMPORTANT: RETURN JSON
    res.json({
      message: "Vendor registered successfully",
      vendor_id: vendorId
    });

  } catch (err) {
    console.error("CREATE VENDOR ERROR:", err);
    res.status(500).json({
      error: "Database Error",
      details: err.message
    });
  }
});

app.post("/api/slot", async (req, res) => {
  const { vendor_id, slot_date, start_time, end_time } = req.body;

  if (!vendor_id || !slot_date || !start_time || !end_time) {
    return res.status(400).json({ error: "Missing slot data" });
  }

  try {
    // Generate next slot ID (S01, S02, ...)
    const idResult = await sql.query(`
      SELECT ISNULL(MAX(CAST(SUBSTRING(slot_id, 2, 10) AS INT)), 0) + 1 AS nextId
      FROM dbo.TimeSlot
    `);

    const nextNum = idResult.recordset[0].nextId;
    const newSlotId = `S${nextNum < 10 ? "0" + nextNum : nextNum}`;

    //  Insert the new slot using VARCHAR for times
    const insertReq = new sql.Request();
    insertReq.input("slot_id", sql.VarChar, newSlotId);
    insertReq.input("vendor_id", sql.VarChar, vendor_id);
    insertReq.input("slot_date", sql.Date, slot_date);
    insertReq.input("start_time", sql.VarChar, start_time); // <- as string
    insertReq.input("end_time", sql.VarChar, end_time);     // <- as string
    insertReq.input("slot_status", sql.VarChar, "AVAILABLE");

    await insertReq.query(`
      INSERT INTO dbo.TimeSlot (slot_id, vendor_id, slot_date, start_time, end_time, slot_status)
      VALUES (@slot_id, @vendor_id, @slot_date, @start_time, @end_time, @slot_status)
    `);

    res.json({ message: "Slot added successfully", slot_id: newSlotId });

  } catch (err) {
    console.error("Error adding slot:", err);
    res.status(500).json({ error: err.message });
  }
});




app.listen(3000, () => console.log("Server running on http://localhost:3000"));