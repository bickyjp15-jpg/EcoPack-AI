let chart = null;

async function getData() {

    console.log("Button clicked");

    const category = document.getElementById("category").value;
    const errorBox = document.getElementById("errorBox");

    errorBox.innerText = "";

    if (!category) {
        errorBox.innerText = "Please select a category.";
        return;
    }

    try {

        const response = await fetch("/recommend", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ category: category })
        });

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();
        console.log("API Response:", data);

        if (data.error) {
            errorBox.innerText = data.error;
            return;
        }

        updateTable(data);
        updateKPI(data);
        updateChart(data);

    } catch (error) {
        console.error("Fetch error:", error);
        errorBox.innerText = "Something went wrong. Check console.";
    }
}


function updateTable(data) {

    const table = document.getElementById("resultTable");
    table.innerHTML = "";

    data.forEach((item, index) => {

        table.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${item.material_name}</td>
            <td>${item.predicted_cost.toFixed(2)}</td>
            <td>${item.predicted_co2.toFixed(2)}</td>
            <td>${item.eco_score.toFixed(2)}</td>
        </tr>
        `;
    });
}


function updateKPI(data) {

    const kpi = document.getElementById("kpiSection");

    kpi.innerHTML = `
    <div class="col-md-6">
        <div class="card p-3 shadow-sm">
            <h6>CO₂ Reduction</h6>
            <h4>${data[0]?.co2_reduction?.toFixed(2)}%</h4>
        </div>
    </div>

    <div class="col-md-6">
        <div class="card p-3 shadow-sm">
            <h6>Cost Savings</h6>
            <h4>₹ ${data[0]?.cost_savings?.toFixed(2)}</h4>
        </div>
    </div>
    `;
}


function updateChart(data) {

    const names = data.map(x => x.material_name);
    const ecoScores = data.map(x => x.eco_score);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(document.getElementById("ecoChart"), {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Eco Score",
                data: ecoScores
            }]
        }
    });
}



document.addEventListener("DOMContentLoaded", function () {

    const btn = document.getElementById("generateBtn");

    if (btn) {
        btn.addEventListener("click", getData);
    }

});
