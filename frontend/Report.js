
// ================= MASTER REPORT =================
function loadMasterReport() {
  fetch("/api/report/master")
    .then(res => res.json())
    .then(summary => {
      if (!summary) return;

      const table = document.getElementById("resultTable");
      table.className = "data-table";
      table.innerHTML = "";

      // Fields and labels
      const headers = [
        { key: "Total_Brides", label: "Total Brides" },
        { key: "Total_Vendors", label: "Total Vendors" },
        { key: "Avg_Vendor_Rating", label: "Avg Vendor Rating" },
        { key: "Highest_Guest_Count", label: "Highest Guest Count" },
        { key: "Highest_Vendor_Booking", label: "Highest Vendor Booking" },
        { key: "Highest_Gehaz_Item_Cost", label: "Highest Gehaz Item Cost" },
        { key: "Avg_Bride_Gehaz_Budget", label: "Avg Bride Gehaz Budget" },
        { key: "Highest_Wedding_Budget", label: "Highest Wedding Budget" },
        { key: "Avg_Wedding_Budget", label: "Avg Wedding Budget" }
      ];

      // Create transposed table 
      headers.forEach(h => {
        const tr = document.createElement("tr");

        const th = document.createElement("th");
        th.textContent = h.label;
        tr.appendChild(th);

        const td = document.createElement("td");
        let value = summary[h.key] !== undefined && summary[h.key] !== null ? summary[h.key] : 0;
        if (h.key === "Avg_Vendor_Rating") value = parseFloat(value).toFixed(2);
        td.textContent = value;
        tr.appendChild(td);

        table.appendChild(tr);
      });
    })
    .catch(err => console.error("Error loading master report:", err));
}


// ================= BRIDE-SPECIFIC REPORT =================
function loadBrides() {
  const brideSelect = document.getElementById("brideSelect");
  brideSelect.innerHTML = '<option value="">-- Select Bride --</option>'; // default option

  fetch("/api/brides")
    .then(res => res.json())
    .then(brides => {
      brides.forEach(bride => {
        const option = document.createElement("option");
        option.value = bride.bride_id;
        option.textContent = bride.name;
        brideSelect.appendChild(option);
      });

      brideSelect.addEventListener("change", function () {
        const brideId = this.value;
        if (!brideId) return clearTable("brideTable");
        loadBrideReport(brideId);
      });
    })
    .catch(err => console.error("Error loading brides:", err));
}

function loadBrideReport(brideId) {
  fetch(`/api/bride/${brideId}`)
    .then(res => {
      if (!res.ok) throw new Error("Bride not found");
      return res.json();
    })
    .then(data => {
      if (!data) return clearTable("brideTable");
      renderTable("brideTable", Array.isArray(data) ? data : [data]);
    })
    .catch(err => console.error("Error loading bride report:", err));
}


// ================= TABLE RENDERING =================
function renderTable(tableId, data) {
  const table = document.getElementById(tableId);
  table.className = "data-table";
  table.innerHTML = "";

  if (!data || data.length === 0) {
    table.innerHTML = "<tr><td>No results found</td></tr>";
    return;
  }

  const fields = Object.keys(data[0]);

  
  fields.forEach(field => {
    const tr = document.createElement("tr");

    const th = document.createElement("th");
    th.textContent = field.replace(/_/g, ' ').toUpperCase();
    tr.appendChild(th);

    data.forEach(row => {
      const td = document.createElement("td");
      td.textContent = row[field] !== undefined && row[field] !== null ? row[field] : "";
      tr.appendChild(td);
    });

    table.appendChild(tr);
  });
}

function clearTable(tableId) {
  const table = document.getElementById(tableId);
  table.innerHTML = "";
}


// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  loadMasterReport();
  loadBrides();
});

// ================= MASTER REPORT =================
async function loadMasterReport() {
    try {
        const res = await fetch("/api/report/master");
        const summary = await res.json();
        
        
        const data = Array.isArray(summary) ? summary[0] : summary;
        if (!data) return;

        const table = document.getElementById("resultTable");
        table.innerHTML = "";

        const headers = [
            { key: "Total_Brides", label: "Total Brides" },
            { key: "Total_Vendors", label: "Total Vendors" },
            { key: "Avg_Vendor_Rating", label: "Avg Vendor Rating" },
            { key: "Highest_Guest_Count", label: "Highest Guest Count" },
            { key: "Highest_Vendor_Booking", label: "Highest Vendor Booking" },
            { key: "Highest_Gehaz_Item_Cost", label: "Highest Gehaz Item Cost" },
            { key: "Avg_Bride_Gehaz_Budget", label: "Avg Bride Gehaz Budget" },
            { key: "Highest_Wedding_Budget", label: "Highest Wedding Budget" },
            { key: "Avg_Wedding_Budget", label: "Avg Wedding Budget" }
        ];

        
        headers.forEach(h => {
            const tr = document.createElement("tr");

            const th = document.createElement("th");
            th.textContent = h.label;
            th.style.textAlign = "left"; // Align labels to the left
            tr.appendChild(th);

            const td = document.createElement("td");
            let value = (data[h.key] !== undefined && data[h.key] !== null) ? data[h.key] : 0;
            
      
            if (h.key === "Avg_Vendor_Rating") value = parseFloat(value).toFixed(2);
            
            td.textContent = value;
            tr.appendChild(td);

            table.appendChild(tr);
        });
    } catch (err) {
        console.error("Error loading master report:", err);
    }
}

// ================= BRIDE-SPECIFIC REPORT =================
async function loadBrideDropdown() {
    try {
        const res = await fetch("/api/brides");
        const brides = await res.json();
        const select = document.getElementById("brideSelect");
        
        select.innerHTML = '<option value="">-- Select Bride --</option>';
        
        brides.forEach(b => {
            const opt = document.createElement("option");
            opt.value = b.bride_id;
            opt.textContent = b.name;
            select.appendChild(opt);
        });

        select.onchange = () => {
            const brideId = select.value;
            if (!brideId) {
                document.getElementById("brideTable").innerHTML = "";
                return;
            }
            loadBrideReport(brideId);
        };
    } catch (err) {
        console.error("Error loading bride list:", err);
    }
}

async function loadBrideReport(brideId) {
    try {
        const res = await fetch(`/api/bride/${brideId}`);
        if (!res.ok) throw new Error("Bride not found");
        const data = await res.json();
        
        renderTransposedTable("brideTable", Array.isArray(data) ? data : [data]);
    } catch (err) {
        console.error("Error loading bride report:", err);
    }
}

// ================= TABLE RENDERING HELPER =================
function renderTransposedTable(tableId, data) {
    const table = document.getElementById(tableId);
    table.innerHTML = "";

    if (!data || data.length === 0) {
        table.innerHTML = "<tr><td>No results found</td></tr>";
        return;
    }

    const fields = Object.keys(data[0]);

    fields.forEach(field => {
        const tr = document.createElement("tr");

        const th = document.createElement("th");
        th.textContent = field.replace(/_/g, ' ').toUpperCase();
        th.style.textAlign = "left";
        tr.appendChild(th);

        data.forEach(row => {
            const td = document.createElement("td");
            td.textContent = (row[field] !== undefined && row[field] !== null) ? row[field] : "-";
            tr.appendChild(td);
        });

        table.appendChild(tr);
    });
}