
/* ==========================================
   DATAVISTA — MAIN APPLICATION
   CSV / EXCEL • DATA HEALTH • SMART INSIGHTS
========================================== */

let uploadedData = [];

document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================
       1. HELPER FUNCTIONS
    ========================================== */

    const byId = (id) => document.getElementById(id);

    function isMissing(value) {
        return (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        );
    }

    function toNumber(value) {
        if (isMissing(value)) return null;

        const number = Number(
            String(value).replace(/,/g, "").trim()
        );

        return Number.isFinite(number) ? number : null;
    }

    function formatNumber(number) {
        return Number(number).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    function median(values) {
        if (!values.length) return 0;

        const sorted = [...values].sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);

        return sorted.length % 2 === 0
            ? (sorted[middle - 1] + sorted[middle]) / 2
            : sorted[middle];
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function addMessageRow(tableBody, message, columns = 1) {
        if (!tableBody) return;

        tableBody.innerHTML = `
            <tr>
                <td colspan="${columns}">
                    ${escapeHTML(message)}
                </td>
            </tr>
        `;
    }

    function isIdentifierColumn(header) {
        return /(^|[\s_-])(id|identifier|code)([\s_-]|$)/i.test(header);
    }

 function isLikelyNumericColumn(header) {
    return /(^|[\s_-])(quantity|qty|units|count|stock|inventory|price|cost|amount|revenue|profit|rating|score|age|salary|balance|discount|percentage|percent)(?=$|[\s_-])/i.test(header);
}

    function getUniqueCount(values) {
        return new Set(values.map(value => String(value))).size;
    }

    /* ==========================================
       2. DATE PARSING
    ========================================== */

    function parseDateValue(value) {
        if (value instanceof Date) {
            return Number.isNaN(value.getTime()) ? null : value;
        }

        if (isMissing(value)) return null;

        const text = String(value).trim();

        let match;

        // YYYY-MM-DD or YYYY/MM/DD
        match = text.match(
            /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/
        );

        if (match) {
            return createValidatedDate(
                Number(match[1]),
                Number(match[2]),
                Number(match[3])
            );
        }

        // DD/MM/YYYY or DD-MM-YYYY
        // Day-first interpretation is used for Indian datasets.
        match = text.match(
            /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
        );

        if (match) {
            return createValidatedDate(
                Number(match[3]),
                Number(match[2]),
                Number(match[1])
            );
        }

        // DD MMM YYYY or DD Month YYYY
        match = text.match(
            /^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/
        );

        if (match) {
            const parsed = new Date(
                `${match[1]} ${match[2]} ${match[3]}`
            );

            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }

        // ISO timestamps and other explicit date-time strings.
        if (
            /^\d{4}-\d{2}-\d{2}[T\s]/.test(text)
        ) {
            const parsed = new Date(text);

            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }

        return null;
    }

    function createValidatedDate(year, month, day) {
        const date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    /* ==========================================
       3. THEME TOGGLE
    ========================================== */

    const themeToggle = byId("themeToggle");

    function applyTheme(theme) {
        const validTheme = theme === "dark" ? "dark" : "light";

        document.documentElement.setAttribute(
            "data-theme",
            validTheme
        );

        if (themeToggle) {
            themeToggle.textContent =
                validTheme === "dark"
                    ? "☀️ Light Mode"
                    : "🌙 Dark Mode";
        }
    }

    let savedTheme = "light";

    try {
        savedTheme =
            localStorage.getItem("datavista-theme") || "light";
    } catch (error) {
        console.warn("Theme preference could not be loaded.", error);
    }

    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {

            const currentTheme =
                document.documentElement.getAttribute("data-theme");

            const newTheme =
                currentTheme === "dark" ? "light" : "dark";

            applyTheme(newTheme);

            try {
                localStorage.setItem("datavista-theme", newTheme);
            } catch (error) {
                console.warn("Theme preference could not be saved.", error);
            }

            if (typeof window.refreshChartsTheme === "function") {
                window.refreshChartsTheme();
            }
        });
    }

    /* ==========================================
       4. CSV AND EXCEL UPLOAD
    ========================================== */

    const uploadButton = byId("uploadButton");
    const csvFileInput = byId("csvFileInput");

    if (uploadButton && csvFileInput) {

        uploadButton.addEventListener("click", function () {
            csvFileInput.click();
        });

        csvFileInput.addEventListener("change", function (event) {

            const file = event.target.files[0];

            if (!file) return;

            // Allow the same file to be selected again later.
            csvFileInput.value = "";

            const extension = file.name
                .split(".")
                .pop()
                .toLowerCase();

            if (!["csv", "xlsx", "xls"].includes(extension)) {
                alert("Please upload a CSV or Excel file.");
                return;
            }

            if (extension === "csv") {
                parseCSV(file);
            } else {
                parseExcel(file);
            }
        });
    }

    /* ==========================================
       5. CSV PARSER
    ========================================== */

    function parseCSV(file) {

        if (typeof Papa === "undefined") {
            alert(
                "PapaParse could not be loaded. Please check your internet connection."
            );
            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,

            transformHeader: header => header.trim(),

            complete: function (results) {

                if (results.errors && results.errors.length) {
                    console.warn(
                        "CSV parsing warnings:",
                        results.errors
                    );
                }

                processUploadedData(results.data, file.name);
            },

            error: function (error) {
                console.error("CSV parsing error:", error);

                alert(
                    "Unable to read this CSV file: " + error.message
                );
            }
        });
    }

    /* ==========================================
       6. EXCEL PARSER
    ========================================== */

    function parseExcel(file) {

        if (typeof XLSX === "undefined") {
            alert(
                "SheetJS could not be loaded. Please check your internet connection."
            );
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            try {
                const workbook = XLSX.read(event.target.result, {
                    type: "array",
                    cellDates: true
                });

                if (!workbook.SheetNames.length) {
                    alert("No worksheet was found in this Excel file.");
                    return;
                }

                const firstSheet =
                    workbook.Sheets[workbook.SheetNames[0]];

                const data = XLSX.utils.sheet_to_json(firstSheet, {
                    defval: "",
                    raw: false
                });

                processUploadedData(data, file.name);

            } catch (error) {
                console.error("Excel parsing error:", error);

                alert("Unable to read this Excel file.");
            }
        };

        reader.onerror = function () {
            alert("There was a problem reading the Excel file.");
        };

        reader.readAsArrayBuffer(file);
    }

    /* ==========================================
       7. PROCESS UPLOADED DATA
    ========================================== */

    function processUploadedData(data, fileName) {

        if (!Array.isArray(data) || data.length === 0) {
            alert(
                "The uploaded file is empty or contains no usable rows."
            );
            return;
        }

        const cleanedData = data.filter(row =>
            row &&
            typeof row === "object" &&
            Object.values(row).some(value => !isMissing(value))
        );

        if (!cleanedData.length) {
            alert("No usable data was found in this file.");
            return;
        }

        const headers = Object.keys(cleanedData[0]);

        if (!headers.length) {
            alert("No column headers were found.");
            return;
        }

        // Store the actual uploaded dataset.
        uploadedData = cleanedData;

        displayDataset(fileName);
        analyzeDataHealth();
        generateSmartInsights();

        // Generate charts after the dataset has been processed.
        if (typeof window.generateCharts === "function") {
            window.generateCharts();
        }
    }

    /* ==========================================
       8. DISPLAY DATASET
    ========================================== */

    function displayDataset(fileName) {

        const emptyState = byId("emptyState");
        const datasetPreview = byId("datasetPreview");

        if (emptyState) emptyState.hidden = true;
        if (datasetPreview) datasetPreview.hidden = false;

        const headers = Object.keys(uploadedData[0]);

        if (byId("fileName")) {
            byId("fileName").textContent = fileName;
        }

        if (byId("totalRows")) {
            byId("totalRows").textContent =
                formatNumber(uploadedData.length);
        }

        if (byId("totalColumns")) {
            byId("totalColumns").textContent =
                formatNumber(headers.length);
        }

        // Table headings.
        const tableHead = byId("previewTableHead");
        const tableBody = byId("previewTableBody");

        if (tableHead) {
            tableHead.innerHTML = `
                <tr>
                    ${headers.map(header => `
                        <th>${escapeHTML(header)}</th>
                    `).join("")}
                </tr>
            `;
        }

        // First 10 rows.
        if (tableBody) {
            tableBody.innerHTML = uploadedData
                .slice(0, 10)
                .map(row => `
                    <tr>
                        ${headers.map(header => `
                            <td>${escapeHTML(row[header])}</td>
                        `).join("")}
                    </tr>
                `)
                .join("");
        }

        // Reveal analysis sections after successful upload.
        document.querySelectorAll(
            ".smart-insights-section, .quality-score-card, .column-quality, .data-detective-section"
        ).forEach(section => {
            section.hidden = false;
        });

        const chartsDashboard = document.getElementById("chartsDashboard");

        if (chartsDashboard) {
        chartsDashboard.hidden = false;
        }

        // Generate Data Detective results.
        displayDetectiveResults();
    }

    /* ==========================================
       9. COLUMN ANALYSIS
    ========================================== */

    function analyzeColumns() {

        if (!uploadedData.length) return [];

        const headers = Object.keys(uploadedData[0]);

        return headers.map(header => {

            const values = uploadedData.map(row => row[header]);

            const nonMissing = values.filter(
                value => !isMissing(value)
            );

            const missingCount =
                values.length - nonMissing.length;

            const numericCount = nonMissing.filter(
                value => toNumber(value) !== null
            ).length;

            const dateCount = nonMissing.filter(
                value => parseDateValue(value) !== null
            ).length;

            const lowerHeader = header.toLowerCase();

            const uniqueCount = getUniqueCount(nonMissing);

            let type = "Text";

            if (nonMissing.length === 0) {
                type = "Empty";

            } else if (isIdentifierColumn(header)) {
                type = "ID";

            } else if (
                (lowerHeader.includes("date") ||
                    lowerHeader.includes("time")) &&
                dateCount / nonMissing.length >= 0.8
            ) {
                type = "Date";

            } else if (
    numericCount / nonMissing.length >= 0.8 ||
(
    isLikelyNumericColumn(header) &&
    numericCount / nonMissing.length >= 0.2
)
) {
    type = "Number";

            } else if (
                dateCount / nonMissing.length >= 0.8
            ) {
                type = "Date";

            } else if (uniqueCount <= 20) {
                type = "Category";
            }

            const invalidCount = type === "Number"
                ? nonMissing.length - numericCount
                : 0;

            return {
                name: header,
                type,
                missingCount,
                invalidCount,
                uniqueCount
            };
        });
    }



/* ==========================================
   DATA DETECTIVE — OUTLIER DETECTION
========================================== */

function detectOutliers() {

    if (!uploadedData.length) return [];

    const columns = analyzeColumns();

    const numericColumns = columns.filter(
        column => column.type === "Number"
    );

    const results = [];

    numericColumns.forEach(column => {

        const values = uploadedData
            .map((row, index) => ({
                value: toNumber(row[column.name]),
                rowNumber: index + 1
            }))
            .filter(item => item.value !== null);

        if (values.length < 4) return;

        const sortedValues = values
            .map(item => item.value)
            .sort((a, b) => a - b);

        // Calculate percentile using linear interpolation.
        function percentile(data, percent) {

            const position = (data.length - 1) * percent;

            const lower = Math.floor(position);
            const upper = Math.ceil(position);

            if (lower === upper) {
                return data[lower];
            }

            return data[lower] +
                (data[upper] - data[lower]) *
                (position - lower);
        }

        const Q1 = percentile(sortedValues, 0.25);
        const Q3 = percentile(sortedValues, 0.75);

        const IQR = Q3 - Q1;

        const lowerBound = Q1 - (1.5 * IQR);
        const upperBound = Q3 + (1.5 * IQR);

        const outliers = values.filter(
            item =>
                item.value < lowerBound ||
                item.value > upperBound
        );

        if (outliers.length > 0) {

            results.push({
                column: column.name,
                count: outliers.length,
                lowerBound,
                upperBound,
                outliers
            });

        }

    });

    return results;
}


function detectSuspiciousValues() {

    if (!uploadedData.length) return [];

    const columns = analyzeColumns();

    const numericColumns = columns.filter(
        column => column.type === "Number"
    );

    const suspiciousValues = [];

    // Column names that normally represent non-negative quantities.
    const nonNegativePattern =
        /quantity|qty|units|count|stock|inventory|price|cost/i;

    numericColumns.forEach(column => {

        uploadedData.forEach((row, index) => {

            const rawValue = row[column.name];

            // Ignore genuinely missing values.
            if (
                rawValue === null ||
                rawValue === undefined ||
                String(rawValue).trim() === ""
            ) {
                return;
            }

            const numericValue = toNumber(rawValue);

            // Check for non-numeric entries in numeric columns.
            if (numericValue === null) {

                suspiciousValues.push({
                    column: column.name,
                    rowNumber: index + 1,
                    value: rawValue,
                    reason: "Non-numeric value found in a numerical column."
                });

                return;
            }

            // Check negative values in likely non-negative columns.
            if (
                numericValue < 0 &&
                nonNegativePattern.test(column.name)
            ) {

                suspiciousValues.push({
                    column: column.name,
                    rowNumber: index + 1,
                    value: rawValue,
                    reason:
                        "Negative value found in a column that normally represents a non-negative quantity or amount."
                });

            }

        });

    });

    return suspiciousValues;
}

        function getCleaningSuggestion(reason) {

    if (reason.includes("Negative value")) {
        return "Verify the original record. Confirm whether negative values are valid for this column.";
    }

    if (reason.includes("Non-numeric")) {
        return "Check the original data source and replace the invalid entry with a valid numerical value.";
    }

    return "Review this value against the original data source before making changes.";
}

/* ==========================================
   DATA DETECTIVE — DISPLAY RESULTS
========================================== */

function displayDetectiveResults() {

    const container = byId("detectiveResults");

    if (!container) return;

    const results = detectOutliers();
    const suspiciousValues = detectSuspiciousValues();

   if (results.length === 0 && suspiciousValues.length === 0) {

    container.innerHTML = `
        <p>
            No potential numerical outliers or suspicious values were detected.
        </p>
    `;

    return;
}

    container.innerHTML = results.map(result => `

        <div class="detective-result-card">

            <h3>${escapeHTML(result.column)}</h3>

            <p>
                <strong>${result.count}</strong>
                potential outlier(s) detected.
            </p>

            <p>
              IQR outlier thresholds:
                ${result.lowerBound.toFixed(2)}
                to
                ${result.upperBound.toFixed(2)}
            </p>

            <h4>Flagged values</h4>

            <ul>
                ${result.outliers.map(item => `
                    <li>
                        Row ${item.rowNumber}:
                        ${escapeHTML(String(item.value))}
                    </li>
                `).join("")}
            </ul>

            <p>
                <strong>Explanation:</strong>
                These values fall outside the IQR boundaries.
                Review them before deciding whether any correction
                is necessary.
            </p>
            <p class="cleaning-suggestion">
    <strong>Suggested action:</strong>
    Review these values against the expected business range
    and verify them with the original data source.
</p>

        </div>

            `).join("");

    // Display suspicious values
    if (suspiciousValues.length > 0) {

        container.innerHTML += `
            <div class="detective-result-card">

                <h3>Suspicious Values</h3>

                <p>
                    ${suspiciousValues.length}
                    suspicious value(s) found.
                </p>

                <ul>
                    ${suspiciousValues.map(item => `
                        <li>
                            <strong>${escapeHTML(item.column)}</strong>
                            — Row ${item.rowNumber}:
                            ${escapeHTML(String(item.value))}
                            <br>
                            <small>${escapeHTML(item.reason)}</small>
                            <p class="cleaning-suggestion">
                        <strong>Suggested action:</strong>
                         ${escapeHTML(getCleaningSuggestion(item.reason))}
                        </p>
                        </li>
                    `).join("")}
                </ul>

                <p>
                    <strong>Note:</strong>
                    These are potential data-quality issues,
                    not confirmed errors. Review them before making changes.
                </p>

            </div>
        `;
    }

}



    /* ==========================================
       10. DUPLICATE ROW DETECTION
    ========================================== */

    function countDuplicateRows() {

        const seen = new Set();

        let duplicates = 0;

        uploadedData.forEach(row => {

            const key = JSON.stringify(row);

            if (seen.has(key)) {
                duplicates++;
            } else {
                seen.add(key);
            }
        });

        return duplicates;
    }

    /* ==========================================
       11. DATA HEALTH AND QUALITY SCORE
    ========================================== */

    function analyzeDataHealth() {

        const columns = analyzeColumns();

        const totalRows = uploadedData.length;
        const totalColumns = columns.length;
        const totalCells = totalRows * totalColumns;

        const missingValues = columns.reduce(
            (sum, column) => sum + column.missingCount,
            0
        );

        const invalidValues = columns.reduce(
            (sum, column) => sum + column.invalidCount,
            0
        );

        const duplicateRows = countDuplicateRows();

        const missingPercentage = totalCells
            ? missingValues / totalCells * 100
            : 0;

        const duplicatePercentage = totalRows
            ? duplicateRows / totalRows * 100
            : 0;

        /*
           DATAVISTA DATA QUALITY FORMULA

           Quality Score =
           100
           - (Missing Percentage / 3)
           - (Invalid Percentage / 3)
           - (Duplicate Percentage / 3)
        */

        const invalidPercentage = totalCells
            ? invalidValues / totalCells * 100
            : 0;

        const qualityScore = Math.max(
            0,
            Math.min(
                100,
                100 -
                (missingPercentage / 3) -
                (invalidPercentage / 3) -
                (duplicatePercentage / 3)
            )
        );

        if (byId("missingValues")) {
            byId("missingValues").textContent =
                formatNumber(missingValues);
        }

        if (byId("duplicateRows")) {
            byId("duplicateRows").textContent =
                formatNumber(duplicateRows);
        }

        if (byId("qualityScore")) {
            byId("qualityScore").textContent =
                Math.round(qualityScore);
        }

        if (byId("qualityProgressBar")) {
            byId("qualityProgressBar").style.width =
                qualityScore + "%";

            byId("qualityProgressBar").setAttribute(
                "aria-valuenow",
                Math.round(qualityScore)
            );
        }

        if (byId("qualityDescription")) {

            let description =
                "Your dataset needs some cleaning.";

            if (qualityScore >= 90) {
                description =
                    "Excellent! Your dataset is in great shape.";

            } else if (qualityScore >= 75) {
                description =
                    "Good! Your dataset has relatively few issues.";

            } else if (qualityScore >= 50) {
                description =
                    "Your dataset has some issues to investigate.";
            }

            byId("qualityDescription").textContent = description;
        }

        if (byId("healthMessage")) {
            byId("healthMessage").textContent =
                `${formatNumber(missingValues)} missing values and ` +
                `${formatNumber(duplicateRows)} duplicate rows found.`;
        }

        // Column quality report.
        const qualityTableBody = byId("qualityTableBody");

        if (qualityTableBody) {

            if (!columns.length) {
                addMessageRow(
                    qualityTableBody,
                    "No columns found.",
                    5
                );

            } else {
                qualityTableBody.innerHTML = columns.map(column => `
                    <tr>
                        <td>${escapeHTML(column.name)}</td>
                        <td>${escapeHTML(column.type)}</td>
                        <td>${formatNumber(column.missingCount)}</td>
                        <td>${formatNumber(column.invalidCount)}</td>
                        <td>${formatNumber(column.uniqueCount)}</td>
                    </tr>
                `).join("");
            }
        }
    }

    /* ==========================================
       12. SMART INSIGHTS
    ========================================== */

    function generateSmartInsights() {

        const columns = analyzeColumns();

        const numericColumns = columns.filter(
            column => column.type === "Number"
        );

        const categoryColumns = columns.filter(
            column => column.type === "Category"
        );

        const statisticsBody = byId("statisticsTableBody");
        const categoryBody = byId("categoryTableBody");
        const insightsContainer = byId("automaticInsights");

        /* ------------------------------------------
           A. NUMERICAL STATISTICS
        ------------------------------------------ */

        if (statisticsBody) {

            let rows = "";

            numericColumns.forEach(column => {

                const values = uploadedData
                    .map(row => toNumber(row[column.name]))
                    .filter(value => value !== null);

                if (!values.length) return;

                const sum = values.reduce(
                    (total, value) => total + value,
                    0
                );

                const average = sum / values.length;

                const minimum = values.reduce(
                    (smallest, value) => Math.min(smallest, value),
                    Infinity
                );

                const maximum = values.reduce(
                    (largest, value) => Math.max(largest, value),
                    -Infinity
                );

                rows += `
                    <tr>
                        <td>${escapeHTML(column.name)}</td>
                        <td>${formatNumber(values.length)}</td>
                        <td>${formatNumber(sum)}</td>
                        <td>${formatNumber(average)}</td>
                        <td>${formatNumber(median(values))}</td>
                        <td>${formatNumber(minimum)}</td>
                        <td>${formatNumber(maximum)}</td>
                    </tr>
                `;
            });

            statisticsBody.innerHTML = rows || `
                <tr>
                    <td colspan="7">No numerical columns found.</td>
                </tr>
            `;
        }

        /* ------------------------------------------
           B. CATEGORY FREQUENCY
        ------------------------------------------ */

        if (categoryBody) {

            let rows = "";

            categoryColumns.forEach(column => {

                const counts = new Map();

                uploadedData.forEach(row => {

                    const value = row[column.name];

                    if (isMissing(value)) return;

                    const key = String(value);

                    counts.set(
                        key,
                        (counts.get(key) || 0) + 1
                    );
                });

                const sorted = [...counts.entries()]
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5);

                sorted.forEach(([value, count]) => {

                    const percentage =
                        count / uploadedData.length * 100;

                    rows += `
                        <tr>
                            <td>${escapeHTML(column.name)}</td>
                            <td>${escapeHTML(value)}</td>
                            <td>${formatNumber(count)}</td>
                            <td>${percentage.toFixed(1)}%</td>
                        </tr>
                    `;
                });
            });

            categoryBody.innerHTML = rows || `
                <tr>
                    <td colspan="4">No category columns found.</td>
                </tr>
            `;
        }

        /* ------------------------------------------
           C. AUTOMATIC INSIGHTS
        ------------------------------------------ */

        if (insightsContainer) {

            const messages = [];

            messages.push(
                `Your dataset contains ${formatNumber(uploadedData.length)} rows and ${formatNumber(columns.length)} columns.`
            );

            numericColumns.forEach(column => {

                const values = uploadedData
                    .map(row => toNumber(row[column.name]))
                    .filter(value => value !== null);

                if (!values.length) return;

                const average = values.reduce(
                    (total, value) => total + value,
                    0
                ) / values.length;

                messages.push(
                    `The average value of ${column.name} is ${formatNumber(average)}.`
                );
            });

            categoryColumns.forEach(column => {

                const counts = new Map();

                uploadedData.forEach(row => {

                    const value = row[column.name];

                    if (isMissing(value)) return;

                    const key = String(value);

                    counts.set(
                        key,
                        (counts.get(key) || 0) + 1
                    );
                });

                const topCategory = [...counts.entries()]
                    .sort((a, b) => b[1] - a[1])[0];

                if (topCategory) {
                    messages.push(
                        `The most frequent value in ${column.name} is "${topCategory[0]}" (${formatNumber(topCategory[1])} records).`
                    );
                }
            });

            insightsContainer.innerHTML = messages.length
                ? messages.map(message => `
                    <p>${escapeHTML(message)}</p>
                `).join("")
                : "<p>No insights could be generated.</p>";
        }
    }

});
