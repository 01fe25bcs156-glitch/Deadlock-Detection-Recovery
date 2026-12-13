
// Get input elements
const processCount = document.getElementById("processCount");
const resourceCount = document.getElementById("resourceCount");

const generateBtn = document.getElementById("generateBtn");

// Get containers
const totalInputs = document.getElementById("totalInputs");

const availableInputs = document.getElementById("availableInputs");

const allocationInputs = document.getElementById("allocationInputs");

const requestInputs = document.getElementById("requestInputs");


function generateAvailable(resources) {

    let html = `<table class="matrix-table">
                    <tr>`;

    // Generate column headings
    for (let j = 0; j < resources; j++) {

        html += `<th>R${j}</th>`;

    }

    html += `</tr><tr>`;

    // Generate input fields
    for (let j = 0; j < resources; j++) {

        html += `
            <td>
                <input type="number"
                       id="available_${j}"
                       min="0"
                       value="0">
            </td>
        `;

    }

    html += `</tr></table>`;

    availableInputs.innerHTML = html;
}


function generateTotal(resources) {

    let html = `<table class="matrix-table">
                    <tr>`;

    // Generate resource headings
    for (let j = 0; j < resources; j++) {

        html += `<th>R${j}</th>`;

    }

    html += `</tr><tr>`;

    // Generate total resource input fields
    for (let j = 0; j < resources; j++) {

        html += `
            <td>
                <input type="number"
                       id="total_${j}"
                       min="0"
                       value="0">
            </td>
        `;

    }

    html += `</tr></table>`;

    totalInputs.innerHTML = html;
}


function generateAllocation(processes, resources) {

    let html = `<table class="matrix-table">

                    <tr>
                        <th>Process</th>`;

    // Generate resource headings
    for (let j = 0; j < resources; j++) {

        html += `<th>R${j}</th>`;

    }

    html += `</tr>`;

    // Generate process rows
    for (let i = 0; i < processes; i++) {

        html += `<tr>`;

        html += `<th>P${i}</th>`;

        // Generate input fields
        for (let j = 0; j < resources; j++) {

            html += `
                <td>
                    <input type="number"
                           id="allocation_${i}_${j}"
                           min="0"
                           value="0">
                </td>
            `;

        }

        html += `</tr>`;

    }

    html += `</table>`;

    allocationInputs.innerHTML = html;
}

function generateRequest(processes, resources) {

    let html = `<table class="matrix-table">

                    <tr>
                        <th>Process</th>`;

    // Resource headings
    for (let j = 0; j < resources; j++) {

        html += `<th>R${j}</th>`;

    }

    html += `</tr>`;

    // Process rows
    for (let i = 0; i < processes; i++) {

        html += `<tr>`;

        html += `<th>P${i}</th>`;

        for (let j = 0; j < resources; j++) {

            html += `
                <td>
                    <input type="number"
                           id="request_${i}_${j}"
                           min="0"
                           value="0">
                </td>
            `;

        }

        html += `</tr>`;

    }

    html += `</table>`;

    requestInputs.innerHTML = html;
}


generateBtn.addEventListener("click", function () {

    let processes = Number(processCount.value);

    let resources = Number(resourceCount.value);

    // Validate inputs
    if (
        !Number.isInteger(processes) ||
        !Number.isInteger(resources) ||
        processes < 1 ||
        resources < 1 ||
        processes > 10 ||
        resources > 10
    ) {
        alert("Enter valid process and resource counts (1 to 10).");
        return;
    }

    // Generate all input sections
   generateTotal(resources);

generateAvailable(resources);

generateAllocation(processes, resources);

generateRequest(processes, resources);

});


function readAvailable(resources) {

    let available = [];

    for (let j = 0; j < resources; j++) {

        let input = document.getElementById(
            `available_${j}`
        );

        if (!input || input.value.trim() === "") {
            throw new Error("Enter all Available resource values.");
        }

        let value = Number(input.value);

        if (!Number.isInteger(value) || value < 0) {
            throw new Error("Available values must be non-negative integers.");
        }

        available.push(value);
    }

    return available;
}


function readTotal(resources) {

    let total = [];

    for (let j = 0; j < resources; j++) {

        let input = document.getElementById(
            `total_${j}`
        );

        if (!input || input.value.trim() === "") {
            throw new Error("Enter all Total Resource values.");
        }

        let value = Number(input.value);

        if (!Number.isInteger(value) || value < 0) {
            throw new Error("Total values must be non-negative integers.");
        }

        total.push(value);
    }

    return total;
}

function validateTotalResources(total, available, allocation) {

    for (let j = 0; j < total.length; j++) {

        let allocated = 0;

        // Calculate allocated instances
        for (let i = 0; i < allocation.length; i++) {

            allocated += allocation[i][j];

        }

        let calculatedTotal = available[j] + allocated;

        if (calculatedTotal !== total[j]) {

            throw new Error(
                `Invalid resources for R${j}. ` +
                `Total must equal Available + Allocated. ` +
                `Expected: ${calculatedTotal}, Entered: ${total[j]}`
            );

        }
    }

    return true;
}


function readMatrix(type, processes, resources) {

    let matrix = [];

    for (let i = 0; i < processes; i++) {

        let row = [];

        for (let j = 0; j < resources; j++) {

            let input = document.getElementById(
                `${type}_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {
                throw new Error(`Enter all ${type} values.`);
            }

            let value = Number(input.value);

            if (!Number.isInteger(value) || value < 0) {
                throw new Error("Matrix values must be non-negative integers.");
            }

            row.push(value);
        }

        matrix.push(row);
    }

    return matrix;
}

function detectDeadlock(available, allocation, request) {

    let n = allocation.length;

    let work = [...available];

    let finish = allocation.map(row =>
        row.every(value => value === 0)
    );

    let steps = [];

    steps.push("Initial Work = [" + work.join(", ") + "]");

    // Deadlock detection algorithm
    while (true) {

        let found = false;

        for (let i = 0; i < n; i++) {

            if (finish[i] === false) {

                let canFinish = request[i].every(
                    (need, j) => need <= work[j]
                );

                if (canFinish) {

                    steps.push(
                        `P${i} can finish. Request = [${request[i]}]`
                    );

                    // Release allocated resources
                    for (let j = 0; j < work.length; j++) {

                        work[j] += allocation[i][j];

                    }

                    finish[i] = true;

                    steps.push(
                        `Work becomes [${work.join(", ")}]`
                    );

                    found = true;

                    break;
                }
            }
        }

        if (found === false) {
            break;
        }
    }

    // Identify deadlocked processes
    let deadlocked = [];

    for (let i = 0; i < n; i++) {

        if (finish[i] === false) {

            deadlocked.push(`P${i}`);

        }
    }

    return {
        deadlocked,
        finish,
        steps
    };
}

const detectBtn = document.getElementById("detectBtn");

const statusDiv = document.getElementById("status");

const executionSteps = document.getElementById("executionSteps");


detectBtn.addEventListener("click", function () {

    try {

        let processes = Number(processCount.value);

        let resources = Number(resourceCount.value);

        // Read input values
        // Read Total Resources
let total = readTotal(resources);

// Read Available Resources
let available = readAvailable(resources);

// Read Allocation Matrix
let allocation = readMatrix(
    "allocation",
    processes,
    resources
);

// Read Request Matrix
let request = readMatrix(
    "request",
    processes,
    resources
);

// Validate resource instances
validateTotalResources(
    total,
    available,
    allocation
);

        // Execute algorithm
        let result = detectDeadlock(
            available,
            allocation,
            request
        );

        // Display result
        if (result.deadlocked.length === 0) {

            statusDiv.textContent =
                "No Deadlock Detected! All processes can finish.";

            statusDiv.style.borderLeftColor = "green";

        } else {

            statusDiv.textContent =
                "Deadlock Detected! Processes: " +
                result.deadlocked.join(", ");

            statusDiv.style.borderLeftColor = "red";

        }

        // Display execution steps
        executionSteps.textContent =
            result.steps.join("\n");

        executionSteps.style.whiteSpace = "pre-line";

    } catch (error) {

        alert(error.message);

    }

});


let simulationState = null;

// Get simulation buttons
const stepBtn = document.getElementById("stepBtn");
const autoBtn = document.getElementById("autoBtn");
const resetBtn = document.getElementById("resetBtn");

const victimSelect = document.getElementById("victimProcess");
const recoverBtn = document.getElementById("recoverBtn");


function initializeSimulation() {

    let processes = Number(processCount.value);
    let resources = Number(resourceCount.value);

    // Read all input values
    let total = readTotal(resources);
    let available = readAvailable(resources);

    let allocation = readMatrix(
        "allocation",
        processes,
        resources
    );

    let request = readMatrix(
        "request",
        processes,
        resources
    );

    // Validate resource configuration
    validateTotalResources(
        total,
        available,
        allocation
    );

    // Create simulation state
    simulationState = {

        work: [...available],

        allocation: allocation.map(row => [...row]),

        request: request.map(row => [...row]),

        finish: allocation.map(row =>
            row.every(value => value === 0)
        ),

        deadlocked: [],

        steps: [],

        history: [],

        completed: false

    };

    simulationState.history.push({
    step: 0,
    work: [...simulationState.work],
    finish: [...simulationState.finish]
});

    simulationState.steps.push(
        "INITIALIZATION"
    );

    simulationState.steps.push(
        "Work = [" + simulationState.work.join(", ") + "]"
    );

    simulationState.steps.push(
        "Finish = [" + simulationState.finish.join(", ") + "]"
    );

    statusDiv.textContent =
        "Simulation initialized. Ready to execute.";

    displaySimulation();

}


function displaySimulation() {

    if (!simulationState) {
        return;
    }

    executionSteps.textContent =
        simulationState.steps.join("\n\n");

    executionSteps.style.whiteSpace = "pre-line";

    if (!simulationState.completed) {

        statusDiv.textContent =
            "Simulation running...";

        statusDiv.style.borderLeftColor = "#2563eb";

    }

    else if (simulationState.deadlocked.length === 0) {

        statusDiv.textContent =
            "No Deadlock Detected! All processes can finish.";

        statusDiv.style.borderLeftColor = "green";

    }

    else {

        statusDiv.textContent =
            "Deadlock Detected! Processes: " +
            simulationState.deadlocked.join(", ");

        statusDiv.style.borderLeftColor = "red";

    }

    updateVictimOptions();
    displayExecutionTable();
    displayProcessStatus();

}

function executeNextStep() {

    try {

        // Initialize if not already initialized
        if (simulationState === null) {

    initializeSimulation();

                                       }

        // Stop if execution is completed
        if (simulationState.completed) {
            return;
        }

        let n = simulationState.allocation.length;

        let work = simulationState.work;

        let found = false;

        simulationState.steps.push(
            "SEARCHING FOR A PROCESS"
        );

        for (let i = 0; i < n; i++) {

            if (simulationState.finish[i] === false) {

                let canFinish =
                    simulationState.request[i].every(
                        (need, j) => need <= work[j]
                    );

                simulationState.steps.push(
                    `Checking P${i}: Request = [` +
                    simulationState.request[i].join(", ") +
                    `], Work = [${work.join(", ")}]`
                );

                if (canFinish) {

                    simulationState.steps.push(
                        `P${i} can finish.`
                    );

                    // Release allocated resources
                    for (let j = 0; j < work.length; j++) {

                        work[j] +=
                            simulationState.allocation[i][j];

                    }

                    simulationState.finish[i] = true;

                    // Save current execution state
simulationState.history.push({
    step: simulationState.history.length,
    work: [...simulationState.work],
    finish: [...simulationState.finish]
});

                    simulationState.steps.push(
                        `Resources released by P${i}.`
                    );




                    simulationState.steps.push(
                        "Updated Work = [" +
                        work.join(", ") + "]"
                    );

                    simulationState.steps.push(
                        "Updated Finish = [" +
                        simulationState.finish.join(", ") + "]"
                    );

                    found = true;

                    break;
                }

                else {

                    simulationState.steps.push(
                        `P${i} cannot finish now.`
                    );

                }

            }

        }

        // If no process can finish
        if (!found) {

            simulationState.completed = true;

            simulationState.deadlocked = [];

            for (let i = 0; i < n; i++) {

                if (simulationState.finish[i] === false) {

                    simulationState.deadlocked.push(`P${i}`);

                }

            }

            if (simulationState.deadlocked.length === 0) {

                simulationState.steps.push(
                    "All processes completed successfully."
                );

            }

            else {

                simulationState.steps.push(
                    "DEADLOCK DETECTED!"
                );

                simulationState.steps.push(
                    "Deadlocked Processes: " +
                    simulationState.deadlocked.join(", ")
                );

            }

        }

        // If all processes finished
        else if (simulationState.finish.every(value => value === true)) {

            simulationState.completed = true;

            simulationState.steps.push(
                "All processes completed successfully."
            );

        }

        displaySimulation();

    }

    catch (error) {

        alert(error.message);

    }

}

function runCompleteSimulation() {

    try {

        // Initialize if needed
        if (simulationState === null) {

            initializeSimulation();

        }

        // Execute remaining steps
        while (!simulationState.completed) {

            executeNextStep();

        }

    }

    catch (error) {

        alert(error.message);

    }

}

// Run Detection button
detectBtn.addEventListener("click", function () {

    simulationState = null;

    runCompleteSimulation();

});


stepBtn.addEventListener("click", function () {

    executeNextStep();

});

autoBtn.addEventListener("click", function () {

    runCompleteSimulation();

});

resetBtn.addEventListener("click", function () {

    // Clear simulation state
    simulationState = null;

    // Clear execution output
    executionSteps.textContent = "";

    // Reset status
    statusDiv.textContent =
        "Waiting for simulation...";

    statusDiv.style.borderLeftColor = "#2563eb";

    // Reset victim dropdown
    victimSelect.innerHTML =
        '<option value="">Select Process</option>';

});

function updateVictimOptions() {

    victimSelect.innerHTML =
        '<option value="">Select Process</option>';

    if (!simulationState ||
        !simulationState.completed) {

        return;

    }

    simulationState.deadlocked.forEach(process => {

        let option = document.createElement("option");

        option.value = process.substring(1);

        option.textContent = process;

        victimSelect.appendChild(option);

    });

}

function recoverDeadlock() {

    try {

        if (!simulationState ||
            !simulationState.completed) {

            alert("Run deadlock detection first.");

            return;

        }

        let victim = victimSelect.value;

        if (victim === "") {

            alert("Please select a victim process.");

            return;

        }

        let i = Number(victim);

        if (!simulationState.deadlocked.includes(`P${i}`)) {

            alert("Select a valid deadlocked process.");

            return;

        }

        simulationState.steps.push(
            "DEADLOCK RECOVERY STARTED"
        );

        simulationState.steps.push(
            `Terminating P${i}...`
        );

        // Release allocated resources
        for (let j = 0;
             j < simulationState.work.length;
             j++) {

            simulationState.work[j] +=
                simulationState.allocation[i][j];

            // Clear allocation
            simulationState.allocation[i][j] = 0;

            // Clear request
            simulationState.request[i][j] = 0;

        }

        // Mark process as finished
        simulationState.finish[i] = true;

        simulationState.steps.push(
            `Resources of P${i} released successfully.`
        );

        simulationState.steps.push(
            "Updated Work = [" +
            simulationState.work.join(", ") + "]"
        );

        // Update input fields on webpage
        for (let j = 0;
             j < simulationState.work.length;
             j++) {

            document.getElementById(
                `available_${j}`
            ).value = simulationState.work[j];

            document.getElementById(
                `allocation_${i}_${j}`
            ).value = 0;

            document.getElementById(
                `request_${i}_${j}`
            ).value = 0;

        }

        // Remove terminated process from deadlocked list
        simulationState.deadlocked =
            simulationState.deadlocked.filter(
                process => process !== `P${i}`
            );

        simulationState.steps.push(
            `P${i} has been terminated.`
        );

        // Continue detection with remaining processes
        simulationState.completed = false;

        victimSelect.value = "";

        displaySimulation();

        simulationState.steps.push(
            "Restarting detection after recovery..."
        );

        runCompleteSimulation();

    }

    catch (error) {

        alert(error.message);

    }

}

// Connect recovery button
recoverBtn.addEventListener("click", recoverDeadlock);


function displayExecutionTable() {
    if (!simulationState) {
        executionTable.innerHTML = "";
        return;
    }

    let html = `
        <table class="matrix-table">
            <tr>
                <th>Step</th>
                <th>Work</th>
                <th>Finish</th>
            </tr>
    `;

    simulationState.history.forEach(item => {
        html += `
            <tr>
                <td>${item.step}</td>
                <td>[${item.work.join(", ")}]</td>
                <td>[${item.finish.map(value => value ? 1 : 0).join(", ")}]</td>
            </tr>
        `;
    });

    html += `</table>`;

    executionTable.innerHTML = html;
}


function displayProcessStatus() {

    if (!simulationState) {
        return;
    }

    let html = "";

    for (let i = 0;
         i < simulationState.finish.length;
         i++) {

        let status = simulationState.finish[i]
            ? "Completed"
            : "Waiting / Unfinished";

        let color = simulationState.finish[i]
            ? "green"
            : "red";

        html += `
            <p>
                <strong>P${i}:</strong>
                <span style="color:${color}">
                    ${status}
                </span>
            </p>
        `;

    }

    document.getElementById("processStatus").innerHTML = html;
}
