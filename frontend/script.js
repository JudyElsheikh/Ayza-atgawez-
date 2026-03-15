// ================= QUERIES =================

const queries = {
  guests: [
    { id: "q2_guest_rsvp_summary", name: "Q2: RSVP Summary" },
    { id: "q3_guest_high_volume", name: "Q3: High Guest Volume (>200)" },
    { id: "q4_guest_no_confirmed", name: "Q4: No Confirmed Guests" },
    { id: "q5_guest_non_responders", name: "Q5: Non-Responders (>50% pending)" },
    { id: "q6_guest_master_report", name: "Q6: Master Attendance Report" },
    { id: "q7_guest_progress_analysis", name: "Q7: Progress vs Guest Count" },
    { id: "q8_guest_outreach_list", name: "Q8: Invitation Outreach List" },
    { id: "q9_guest_cost_estimation", name: "Q9: Cost Estimation (500 EGP/head)" }
  ],
  vendors: [
    { id: "q1_vendor_booking_count", name: "Q1: Vendor Booking Popularity" },
    { id: "q2_vendor_no_appointments", name: "Q2: Vendors With No Bookings" },
    { id: "q3_vendor_appointment_report", name: "Q3: Appointment Details Report" },
    { id: "q4_vendor_rating_summary", name: "Q4: Vendor Rating Stats" },
    { id: "q5_vendor_unused_slots", name: "Q5: Vendors with Unused Slots" },
    { id: "q6_vendor_multi_booking_brides", name: "Q6: High-Activity Brides" },
    { id: "q7_vendor_update_avg_rating", name: "Q7: Sync Vendor Average Ratings" },
    { id: "q8_vendor_mark_booked_slots", name: "Q8: Mark Slots as Booked" },
    { id: "q9_vendor_revenue_est", name: "Q9: Vendor Revenue Estimation" }
  ],
  gehaz: [
    { id: "q1_gehaz_budget_comparison", name: "Q1: Spending vs Budget" },
    { id: "q2_gehaz_category_spending", name: "Q2: Spending by Category" },
    { id: "q3_gehaz_expensive_relative", name: "Q3: Expensive Relative Items" },
    { id: "q4_gehaz_max_cost_category", name: "Q4: Max-Cost per Category" },
    { id: "q5_gehaz_over_budget_flags", name: "Q5: Brides Over Budget" },
    { id: "q6_gehaz_not_purchased_list", name: "Q6: Not Purchased Master List" },
    { id: "q7_gehaz_update_progress", name: "Q7: Sync Gehaz Progress %" },
    { id: "q8_gehaz_top_10_expensive", name: "Q8: Top 10 Most Expensive Items" },
    { id: "q9_gehaz_essential_progress", name: "Q9: Essential Items Progress %" },
    { id: "q10_gehaz_essential_remaining", name: "Q10: Essential Items Remaining" }
  ],
  reviews: [
    { id: "q1_review_high_feedback", name: "Q1: Vendors with >5 Reviews" },
    { id: "q2_review_above_platform_avg", name: "Q2: Top-Rated Vendors" },
    { id: "q3_review_active_brides", name: "Q3: Highly Active Brides" },
    { id: "q4_review_positive_keywords", name: "Q4: Positive Keywords ('good', 'great')" },
    { id: "q5_review_vendor_details", name: "Q5: Vendor Details + Ratings" },
    { id: "q6_review_bride_categories", name: "Q6: Bride Category Reviews" },
    { id: "q7_review_low_rating_flags", name: "Q7: Low Rating Warning (<= 2)" }
  ],
  checklist: [
  { id: "q1_checklist_view", name: "Q1: View Wedding Checklist" },
  { id: "q2_checklist_progress", name: "Q2: Get Checklist Progress %" },
  { id: "q3_checklist_budget_summary", name: "Q3: View Budget Summary" },
  { id: "q4_checklist_exceeding_budget", name: "Q4: Brides Exceeding Budget" },
  { id: "q5_checklist_pending_items", name: "Q5: View Pending Checklist Items" },
  { id: "q6_checklist_category_costs", name: "Q6: Category-wise Cost Breakdown" }
]

};

// ================= SELECT BOX POPULATION =================
const categorySelect = document.getElementById("category");
const querySelect = document.getElementById("query");

categorySelect.addEventListener("change", function () {
  // Clear existing options
  querySelect.innerHTML = '<option value="">-- Select a Query --</option>';

  const selectedCategory = this.value;
  const selectedQueries = queries[selectedCategory] || [];
  
  selectedQueries.forEach(q => {
    const option = document.createElement("option");
    option.value = q.id;
    option.textContent = q.name;
    querySelect.appendChild(option);
  });
});

// ================= RUN QUERY =================
function runQuery() {
  const queryId = querySelect.value;
  if (!queryId) {
    alert("Please select a query first!");
    return;
  }

  fetch(`/api/query/${queryId}`)
    .then(res => {
      if (!res.ok) throw new Error("Network response was not ok");
      return res.json();
    })
    .then(data => renderTable(data))
    .catch(err => {
      console.error("Error fetching query:", err);
      alert("Error: " + err.message);
    });
}

// ================= RENDER TABLE =================
function renderTable(data) {
  const table = document.getElementById("resultTable");
  table.innerHTML = "";

  if (!data || data.length === 0) {
    table.innerHTML = "<tr><td>No results found</td></tr>";
    return;
  }

  // Table header
  const header = Object.keys(data[0]);
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  header.forEach(h => {
    const th = document.createElement("th");
    th.textContent = h.replace(/_/g, ' ').toUpperCase();
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Table body
  const tbody = document.createElement("tbody");
  data.forEach(row => {
    const tr = document.createElement("tr");
    header.forEach(h => {
      const td = document.createElement("td");
      td.textContent = row[h];
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
}

const schemaMap = {
  Bride: ['bride_id', 'wedding_date', 'gehaz_budget', 'total_guest_count'],
  Guest: ['guest_id', 'bride_id', 'name', 'rsvp_status', 'email'],
  GehazItem: ['item_id', 'bride_id', 'item_name', 'gehaz_status', 'cost', 'category'],
  Vendor: ['vendor_id', 'service_category', 'average_rating', 'vendor_status'],
  Appointment: ['appointment_id', 'slot_id', 'bride_id', 'vendor_id'],
  Review: ['review_id', 'vendor_id', 'bride_id', 'rating_score', 'text'],
  WeddingListItem: ['checklist_id', 'bride_id', 'vendor_name', 'vendor_category', 'booking_status', 'cost']
};

function showTableForm() {
  const table = document.getElementById("tableSelector").value;
  const container = document.getElementById("formContainer");
  const inputFields = document.getElementById("inputFields");
  
  if (!table) { container.style.display = "none"; return; }

  container.style.display = "block";
  document.getElementById("formTitle").innerText = "Manage " + table;
  inputFields.innerHTML = "";

  schemaMap[table].forEach(field => {
    const input = document.createElement("input");
    input.type = field.includes('date') ? 'date' : (field.includes('cost') || field.includes('budget') ? 'number' : 'text');
    input.id = "inp_" + field;
    input.placeholder = field.replace(/_/g, ' ').toUpperCase();
    inputFields.appendChild(input);
  });
}

// Function to collect data and send to the generic Insert API
function handleInsert() {
  const table = document.getElementById("tableSelector").value;
  const data = {};
  schemaMap[table].forEach(field => {
    const val = document.getElementById("inp_" + field).value;
    if (val) data[field] = val;
  });

  fetch(`/api/insert/${table}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
  .then(res => res.text())
  .then(msg => alert(msg));
}
