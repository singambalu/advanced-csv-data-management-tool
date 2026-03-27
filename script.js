let chartInstance = null;

document.getElementById("fileInput").addEventListener("change", function (e) {
    const reader = new FileReader();
    reader.onload = () => buildTable(reader.result);
    reader.readAsText(e.target.files[0]);
});

function buildTable(csv) {
    const rows = csv.split("\n").map(r => r.trim()).filter(r => r);
    const headers = rows[0].split(",");

    const thead = document.getElementById("tableHead");
    const tbody = document.getElementById("tableBody");

    thead.innerHTML = "";
    tbody.innerHTML = "";

    let headerHTML = "<tr>";
    headers.forEach((h, i) => {
        headerHTML += `
        <th>${h}<br>
            <select class="filter" data-col="${i}" onchange="applyFilters()">
                <option value="">All</option>
            </select>
        </th>`;
    });
    headerHTML += "</tr>";
    thead.innerHTML = headerHTML;

    rows.slice(1).forEach(row => {
        const cols = row.split(",");
        let tr = "<tr>";
        cols.forEach(c => tr += `<td>${c}</td>`);
        tr += "</tr>";
        tbody.innerHTML += tr;
    });

    populateFilters();

    document.getElementById("tableCard").style.display = "block";
    updateChart();
    document.getElementById("chartCard").style.display = "block";
}

function populateFilters() {
    document.querySelectorAll(".filter").forEach(filter => {
        const col = filter.dataset.col;
        const values = new Set();

        document.querySelectorAll("#tableBody tr").forEach(row => {
            values.add(row.cells[col].innerText);
        });

        values.forEach(v => {
            const opt = document.createElement("option");
            opt.value = v;
            opt.textContent = v;
            filter.appendChild(opt);
        });
    });
}

function applyFilters() {
    const filters = document.querySelectorAll(".filter");

    document.querySelectorAll("#tableBody tr").forEach(row => {
        let visible = true;
        filters.forEach(f => {
            const col = f.dataset.col;
            if (f.value && row.cells[col].innerText !== f.value) {
                visible = false;
            }
        });
        row.style.display = visible ? "" : "none";
    });

    updateChart();
}

function updateChart() {
    const counts = {};
    document.querySelectorAll("#tableBody tr").forEach(row => {
        if (row.style.display === "none") return;
        const key = row.cells[0].innerText;
        counts[key] = (counts[key] || 0) + 1;
    });

    const ctx = document.getElementById("dataChart");
    const type = document.getElementById("chartType").value;

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: Object.keys(counts),
            datasets: [{
                data: Object.values(counts),
                backgroundColor: [
                    "#667eea", "#764ba2", "#4fd1c5", "#f6ad55", "#fc8181"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: type === "pie" }
            }
        }
    });
}

function downloadFilteredCSV() {
    const rows = [];
    const headers = [];

    document.querySelectorAll("#tableHead th").forEach(th => {
        headers.push(th.childNodes[0].textContent.trim());
    });
    rows.push(headers.join(","));

    document.querySelectorAll("#tableBody tr").forEach(row => {
        if (row.style.display === "none") return;
        const data = [];
        row.querySelectorAll("td").forEach(td => data.push(td.innerText));
        rows.push(data.join(","));
    });

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "filtered_data.csv";
    link.click();
}