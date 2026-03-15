let currentBrideId = null;

document.addEventListener("DOMContentLoaded", loadBrides);

function showSection(sectionId, btnElement) {
  // Hide all sections
  document.querySelectorAll('.tab-content').forEach(sec => sec.classList.add('hidden'));
  
  // Show target section
  document.getElementById(sectionId).classList.remove('hidden');

  // Update active button styling
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  btnElement.classList.add('active');
  
  // Refresh specific data if necessary
  if(sectionId === 'bookingSection') loadVendors();
}
async function loadVendors() {
  const res = await fetch("/api/vendors");
  const vendors = await res.json();
  const select = document.getElementById("vendorSelect");
  select.innerHTML = '<option value="">-- Select a Vendor --</option>';
  
  vendors.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v.vendor_id;
    opt.textContent = `${v.name} (${v.service_category})`;
    select.appendChild(opt);
  });
}

async function loadVendorSlots() {
  const vendorId = document.getElementById("vendorSelect").value;
  if (!vendorId) return;

  // Uses your existing endpoint to get slots for a specific vendor
  const res = await fetch(`/api/table/TimeSlot/vendor/${vendorId}`);
  const slots = await res.json();
  
  const select = document.getElementById("slotSelect");
  select.innerHTML = "";
  
  // Only show slots that are 'AVAILABLE'
  const available = slots.filter(s => s.slot_status === 'AVAILABLE');
  
  if (available.length === 0) {
    select.innerHTML = '<option>No slots available</option>';
    return;
  }

  available.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.slot_id;
    // Format the date/time nicely
    opt.textContent = `${s.slot_date.split('T')[0]} | ${s.start_time} - ${s.end_time}`;
    select.appendChild(opt);
  });
}
// Call this when the page loads
loadVendors();
async function loadGuests() {
  if (!currentBrideId) return;

  const res = await fetch(`/api/table/Guest/bride/${currentBrideId}`);
  const guests = await res.json();

  const tbody = document.getElementById("guestTable");
  tbody.innerHTML = "";

  guests.forEach(g => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><input value="${g.name}" id="gname-${g.guest_id}"></td>
      <td><input value="${g.email || ""}" id="gemail-${g.guest_id}"></td>
      <td>
        <select id="grsvp-${g.guest_id}">
          <option ${g.rsvp_status === "PENDING" ? "selected" : ""}>PENDING</option>
          <option ${g.rsvp_status === "CONFIRMED" ? "selected" : ""}>CONFIRMED</option>
          <option ${g.rsvp_status === "DECLINED" ? "selected" : ""}>DECLINED</option>
        </select>
      </td>
      <td>
        <button onclick="updateGuest('${g.guest_id}')">Save</button>
        <button onclick="deleteGuest('${g.guest_id}')">Delete</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

async function loadGehaz() {
  if (!currentBrideId) return;

  const res = await fetch(`/api/table/GehazItem/bride/${currentBrideId}`);
  const items = await res.json();

  const tbody = document.getElementById("gehazTable");
  tbody.innerHTML = "";

  items.forEach(i => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><input value="${i.item_name}" id="gname-${i.item_id}"></td>
      <td>
        <select id="gcat-${i.item_id}">
          <option value="Essential" ${i.category === "Essential" ? "selected" : ""}>Essential</option>
          <option value="Optional" ${i.category === "Optional" ? "selected" : ""}>Optional</option>
        </select>
      </td>

      <td><input type="number" value="${i.cost}" id="gcost-${i.item_id}"></td>
      <td>
        <select id="gstatus-${i.item_id}">
          <option ${i.gehaz_status === "Purchased" ? "selected" : ""}>Purchased</option>
          <option ${i.gehaz_status === "Not Purchased" ? "selected" : ""}>Not Purchased</option>
        </select>
      </td>
      <td>
        <button onclick="updateGehaz('${i.item_id}')">Save</button>
        <button onclick="deleteGehaz('${i.item_id}')">Delete</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

async function loadWeddingList() {
  if (!currentBrideId) return;

  const res = await fetch(`/api/table/WeddingListItem/bride/${currentBrideId}`);
  const items = await res.json();

  const tbody = document.getElementById("wlTable");
  tbody.innerHTML = "";

  items.forEach(w => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><input value="${w.vendor_category}" id="wlcat-${w.checklist_id}"></td>
      <td>
        <select id="wlstatus-${w.checklist_id}">
          <option ${w.booking_status === "PENDING" ? "selected" : ""}>PENDING</option>
          <option ${w.booking_status === "BOOKED" ? "selected" : ""}>BOOKED</option>
          <option ${w.booking_status === "PAID" ? "selected" : ""}>PAID</option>
        </select>
      </td>
      <td><input type="number" value="${w.cost}" id="wlcost-${w.checklist_id}"></td>
      <td>
        <button onclick="updateWeddingList('${w.checklist_id}')">Save</button>
        <button onclick="deleteWeddingList('${w.checklist_id}')">Delete</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}


async function loadBrides() {
  const res = await fetch("/api/brides");
  const brides = await res.json();

  const select = document.getElementById("brideSelect");
  select.innerHTML = "";

  brides.forEach(b => {
    const opt = document.createElement("option");
    opt.value = b.bride_id;
    opt.textContent = `${b.name} (${b.bride_id})`;
    select.appendChild(opt);
  });

  select.onchange = () => loadBride(select.value);
  if (brides.length) loadBride(brides[0].bride_id);
}

async function loadBride(id) {
  currentBrideId = id;
  const res = await fetch(`/api/bride/${id}`);
  const b = await res.json();
  document.getElementById('name').value = b.name;
  document.getElementById('email').value = b.email;
  name.value = b.name;
  email.value = b.email;
  phone.value = b.phone_number;
  wedding_date.value = b.wedding_date?.split("T")[0];
  gehaz_budget.value = b.gehaz_budget;
  total_guest_count.value = b.total_guest_count;
  loadGuests();
   loadGehaz();        // ✅ ADD THIS
  loadWeddingList();
}

async function loadVendorSlots() {
  const vendorId = document.getElementById("vendorSelect").value;
  if (!vendorId) return;

  const res = await fetch(`/api/table/TimeSlot/vendor/${vendorId}`);
  const slots = await res.json();

  const select = document.getElementById("slotSelect");
  select.innerHTML = "";

  const available = slots.filter(s => s.slot_status === 'AVAILABLE');

  if (available.length === 0) {
    select.innerHTML = '<option>No slots available</option>';
    return;
  }

  available.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.slot_id;
    opt.textContent = `${s.slot_date.split('T')[0]} | ${s.start_time} - ${s.end_time}`;
    select.appendChild(opt);
  });
}


/* ---------- UPDATE ---------- */
async function updateBride() {
  await fetch(`/api/update/Bride/bride_id/${currentBrideId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      wedding_date: wedding_date.value,
      gehaz_budget: +gehaz_budget.value,
      total_guest_count: +total_guest_count.value
    })
  });

  await fetch(`/api/update/EndUser/user_id/${currentBrideId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name.value,
      email: email.value,
      phone_number: phone.value
    })
  });

  alert("Bride updated");
  loadBrides();
}

/* ---------- DELETE ---------- */
async function deleteBride() {
  if (!confirm("Delete bride and all related data?")) return;

  await fetch(`/api/delete/Bride/bride_id/${currentBrideId}`, { method: "DELETE" });
  await fetch(`/api/delete/EndUser/user_id/${currentBrideId}`, { method: "DELETE" });

  alert("Bride deleted");
  loadBrides();
}

/* ---------- ADD GUEST ---------- */

function generateNextId(currentItems, prefix, idField) {
    if (!currentItems || currentItems.length === 0) return `${prefix}01`;
    
    // Extract numeric parts, sort them, and find the max
    const ids = currentItems.map(item => {
        const numericPart = item[idField].replace(prefix, "");
        return parseInt(numericPart, 10);
    });
    
    const maxId = Math.max(...ids);
    const nextId = maxId + 1;
    
    // Pad with zero if needed 
    return `${prefix}${nextId < 10 ? '0' + nextId : nextId}`;
}


// 1. ADD GUEST 
async function addGuest() {
    const brideId = document.getElementById('brideSelect').value;
    const name = document.getElementById('guest_name').value;
    const email = document.getElementById('guest_email').value;
    const rsvp = document.getElementById('guest_rsvp').value;

    // Fetch existing guests to calculate the next ID
    const response = await fetch(`/api/table/Guest/bride/${brideId}`);
    const guests = await response.json();
    
    const newGuestId = generateNextId(guests, "G", "guest_id");

    const payload = {
        guest_id: newGuestId,
        bride_id: brideId,
        name: name,
        email: email,
        rsvp_status: rsvp
    };

    const result = await fetch('/api/insert/Guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (result.ok) {
        alert("Guest Added: " + newGuestId);
     
        await loadGuests(); 
    } else {
        const err = await result.text();
        alert("Server Error: " + err);
    }
}

// 2. ADD GEHAZ ITEM
async function addGehaz() {
    const brideId = document.getElementById('brideSelect').value;
    const item_name = document.getElementById('gehaz_name').value;
    const category = document.getElementById('gehaz_category').value;
    const cost = document.getElementById('gehaz_cost').value;
    const status = document.getElementById('gehaz_status').value;

    const response = await fetch(`/api/table/GehazItem/bride/${brideId}`);
    const items = await response.json();
    const newItemId = generateNextId(items, "I", "item_id");

    const payload = {
        item_id: newItemId,
        bride_id: brideId,
        item_name: item_name,
        category: category,
        cost: parseFloat(cost),
        gehaz_status: status
    };

    const result = await fetch('/api/insert/GehazItem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (result.ok) {
        alert("Gehaz Item Added: " + newItemId);
        await loadGehaz(); 
    }
}

// 3. ADD WEDDING LIST ITEM 
async function addWeddingList() {
    const brideId = document.getElementById('brideSelect').value;
    const category = document.getElementById('wl_category').value;
    const cost = document.getElementById('wl_cost').value;

    const response = await fetch(`/api/table/WeddingListItem/bride/${brideId}`);
    const items = await response.json();
    const newChecklistId = generateNextId(items, "CL", "checklist_id");

    const payload = {
        checklist_id: newChecklistId,
        bride_id: brideId,
        vendor_category: category,
        vendor_name: "TBD", 
        booking_status: 'PENDING',
        cost: parseFloat(cost)
    };

    const result = await fetch('/api/insert/WeddingListItem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (result.ok) {
        alert("Checklist Item Added: " + newChecklistId);
        await loadWeddingList();
    }
}
async function updateGuest(guestId) {
  await fetch(`/api/update/Guest/guest_id/${guestId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: document.getElementById(`gname-${guestId}`).value,
      email: document.getElementById(`gemail-${guestId}`).value,
      rsvp_status: document.getElementById(`grsvp-${guestId}`).value
    })
  });

  alert("Guest updated");
}

async function deleteGuest(guestId) {
  if (!confirm("Delete this guest?")) return;

  await fetch(`/api/delete/Guest/guest_id/${guestId}`, {
    method: "DELETE"
  });

  loadGuests();
}

async function updateGehaz(itemId) {
  await fetch(`/api/update/GehazItem/item_id/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      item_name: document.getElementById(`gname-${itemId}`).value,
      category: document.getElementById(`gcat-${itemId}`).value,
      cost: +document.getElementById(`gcost-${itemId}`).value,
      gehaz_status: document.getElementById(`gstatus-${itemId}`).value
    })
  });

  alert("Gehaz item updated");
}

async function deleteGehaz(itemId) {
  if (!confirm("Delete this gehaz item?")) return;

  await fetch(`/api/delete/GehazItem/item_id/${itemId}`, {
    method: "DELETE"
  });

  loadGehaz();
}

async function updateWeddingList(id) {
  await fetch(`/api/update/WeddingListItem/checklist_id/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      vendor_category: document.getElementById(`wlcat-${id}`).value,
      booking_status: document.getElementById(`wlstatus-${id}`).value,
      cost: +document.getElementById(`wlcost-${id}`).value
    })
  });

  alert("Wedding list updated");
}

async function deleteWeddingList(id) {
  if (!confirm("Delete this checklist item?")) return;

  await fetch(`/api/delete/WeddingListItem/checklist_id/${id}`, {
    method: "DELETE"
  });

  loadWeddingList();
}

async function bookAppointment() {
  const vendorId = document.getElementById("vendorSelect").value;
  const slotId = document.getElementById("slotSelect").value;
  
  if (!currentBrideId || !vendorId || !slotId) {
    alert("Please select both a vendor and a slot.");
    return;
  }


  const appRes = await fetch("/api/query/q3_vendor_appointment_report");
  const apps = await appRes.json();
  

  const appId = generateNextId(apps, "APP_", "appointment_id"); 

  const payload = {
    appointment_id: appId,
    slot_id: slotId,
    bride_id: currentBrideId,
    vendor_id: vendorId
  };

 
  //  Insert the Appointment
  const result = await fetch('/api/insert/Appointment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (result.ok) {
    // Update the Slot status to 'BOOKED' so no one else takes it
    await fetch(`/api/update/TimeSlot/slot_id/${slotId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slot_status: 'BOOKED' })
    });

    alert("Appointment booked successfully! ID: " + appId);
    loadVendorSlots(); 
  }
}