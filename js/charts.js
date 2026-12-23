
/* ==========================================
   DATAVISTA — CHART.JS VISUALIZATIONS

   1. Category Bar Chart
   2. Category Doughnut Chart
   3. Numerical Histogram
   4. Date-Based Time-Series Chart
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================
       1. CHART INSTANCES AND ELEMENTS
    ========================================== */

    const chartInstances = {
        categoryBar: null,
        categoryDoughnut: null,
        numericHistogram: null,
        timeSeries: null
    };

    let chartElements = {};


    /* ==========================================
       2. CHART DASHBOARD STYLES
    ========================================== */

    function injectChartStyles() {

        if (document.getElementById("datavistaChartStyles")) {
            return;
        }

        const style = document.createElement("style");

        style.id = "datavistaChartStyles";

        style.textContent = `
            #chartsDashboard {
                width: 100%;
                margin-top: 30px;
            }

            #chartsDashboard .chart-controls {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 16px;
                margin: 20px 0;
            }

            #chartsDashboard .chart-controls > div {
                min-width: 0;
            }

            #chartsDashboard .chart-controls label {
                display: block;
                margin-bottom: 8px;
            }

            #chartsDashboard .chart-controls select {
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
            }

            #chartsDashboard .charts-grid {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 20px;
                width: 100%;
            }

            #chartsDashboard .chart-card {
                min-width: 0;
                box-sizing: border-box;
            }

            #chartsDashboard .chart-card-wide {
                grid-column: 1 / -1;
            }

            #chartsDashboard .chart-canvas-wrap {
                position: relative;
                width: 100%;
                height: 320px;
                min-width: 0;
            }

            #chartsDashboard .chart-card-wide .chart-canvas-wrap {
                height: 350px;
            }

            #chartsDashboard .chart-empty-message {
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 180px;
                text-align: center;
                padding: 20px;
                box-sizing: border-box;
                opacity: 0.75;
            }

            #chartsDashboard .chart-empty-message[hidden] {
                display: none;
            }

            #chartsDashboard canvas[hidden] {
                display: none !important;
            }

            @media (max-width: 800px) {

                #chartsDashboard .chart-controls {
                    grid-template-columns: 1fr;
                }

                #chartsDashboard .charts-grid {
                    grid-template-columns: 1fr;
                }

                #chartsDashboard .chart-card-wide {
                    grid-column: auto;
                }

                #chartsDashboard .chart-canvas-wrap,
                #chartsDashboard .chart-card-wide .chart-canvas-wrap {
                    height: 300px;
                }
            }

            @media (max-width: 480px) {

                #chartsDashboard .chart-canvas-wrap,
                #chartsDashboard .chart-card-wide .chart-canvas-wrap {
                    height: 260px;
                }
            }
        `;

        document.head.appendChild(style);
    }


    /* ==========================================
       3. CREATE CHART DASHBOARD
    ========================================== */

    function setupChartsSection() {

        const insightsSection = document.querySelector(
            ".smart-insights-section"
        );

        if (!insightsSection) {
            console.error(
                "DataVista: .smart-insights-section was not found."
            );
            return;
        }

        if (document.getElementById("chartsDashboard")) {
            return;
        }

        injectChartStyles();

        const chartsHTML = `
            <section class="charts-dashboard" id="chartsDashboard" hidden>

                <h2>Data Visualizations</h2>

                <p>
                    Explore your uploaded dataset through interactive charts.
                </p>

                <div class="chart-controls">

                    <div>
                        <label for="categoryChartSelect">
                            Category column
                        </label>

                        <select id="categoryChartSelect"></select>
                    </div>

                    <div>
                        <label for="numericChartSelect">
                            Numerical column
                        </label>

                        <select id="numericChartSelect"></select>
                    </div>

                    <div>
                        <label for="dateChartSelect">
                            Date column
                        </label>

                        <select id="dateChartSelect"></select>
                    </div>

                </div>

                <div class="charts-grid">

                    <div class="chart-card">
                        <h3>Category Distribution</h3>

                        <div class="chart-canvas-wrap">
                            <canvas id="categoryBarCanvas"></canvas>

                            <p
                                class="chart-empty-message"
                                id="categoryBarMessage"
                                hidden
                            ></p>
                        </div>
                    </div>

                    <div class="chart-card">
                        <h3>Category Proportions</h3>

                        <div class="chart-canvas-wrap">
                            <canvas id="categoryDoughnutCanvas"></canvas>

                            <p
                                class="chart-empty-message"
                                id="categoryDoughnutMessage"
                                hidden
                            ></p>
                        </div>
                    </div>

                    <div class="chart-card chart-card-wide">
                        <h3>Numerical Distribution</h3>

                        <div class="chart-canvas-wrap">
                            <canvas id="numericHistogramCanvas"></canvas>

                            <p
                                class="chart-empty-message"
                                id="numericHistogramMessage"
                                hidden
                            ></p>
                        </div>
                    </div>

                    <div class="chart-card chart-card-wide">
                        <h3>Trend Over Time</h3>

                        <div class="chart-canvas-wrap">
                            <canvas id="timeSeriesCanvas"></canvas>

                            <p
                                class="chart-empty-message"
                                id="timeSeriesMessage"
                                hidden
                            ></p>
                        </div>
                    </div>

                </div>

            </section>
        `;

        insightsSection.insertAdjacentHTML(
            "afterend",
            chartsHTML
        );

        chartElements = {

            categorySelect: document.getElementById(
                "categoryChartSelect"
            ),

            numericSelect: document.getElementById(
                "numericChartSelect"
            ),

            dateSelect: document.getElementById(
                "dateChartSelect"
            ),

            categoryBar: document.getElementById(
                "categoryBarCanvas"
            ),

            categoryDoughnut: document.getElementById(
                "categoryDoughnutCanvas"
            ),

            numericHistogram: document.getElementById(
                "numericHistogramCanvas"
            ),

            timeSeries: document.getElementById(
                "timeSeriesCanvas"
            ),

            categoryBarMessage: document.getElementById(
                "categoryBarMessage"
            ),

            categoryDoughnutMessage: document.getElementById(
                "categoryDoughnutMessage"
            ),

            numericHistogramMessage: document.getElementById(
                "numericHistogramMessage"
            ),

            timeSeriesMessage: document.getElementById(
                "timeSeriesMessage"
            )
        };

        chartElements.categorySelect.addEventListener(
            "change",
            generateCharts
        );

        chartElements.numericSelect.addEventListener(
            "change",
            generateCharts
        );

        chartElements.dateSelect.addEventListener(
            "change",
            generateCharts
        );
    }


    /* ==========================================
       4. HELPER FUNCTIONS
    ========================================== */

    function isMissing(value) {
        return (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        );
    }

    function getValidNumber(value) {

        if (isMissing(value)) return null;

        const number = Number(
            String(value).replace(/,/g, "").trim()
        );

        return Number.isFinite(number) ? number : null;
    }

    function formatAxisNumber(value) {
        return Number(value).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    function isIdentifierColumn(header) {
        return /(^|[\s_-])(id|identifier|code)([\s_-]|$)/i.test(header);
    }


    /* ==========================================
       5. DATE PARSING
    ========================================== */

    function parseChartDate(value) {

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

        // DD MMM YYYY
        match = text.match(
            /^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/
        );

        if (match) {
            const parsed = new Date(
                `${match[1]} ${match[2]} ${match[3]}`
            );

            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }

        // ISO date-time.
        if (/^\d{4}-\d{2}-\d{2}[T\s]/.test(text)) {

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

    function getLocalDateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    /* ==========================================
       6. IDENTIFY COLUMN TYPES
    ========================================== */

    function getChartColumnTypes() {

        if (
            !Array.isArray(uploadedData) ||
            !uploadedData.length
        ) {
            return {
                categoryColumns: [],
                numericColumns: [],
                dateColumns: []
            };
        }

        const headers = Object.keys(uploadedData[0]);

        const categoryColumns = [];
        const numericColumns = [];
        const dateColumns = [];

        headers.forEach(header => {

            const values = uploadedData
                .map(row => row[header])
                .filter(value => !isMissing(value));

            if (!values.length) return;

            if (isIdentifierColumn(header)) {
                return;
            }

            const numericCount = values.filter(
                value => getValidNumber(value) !== null
            ).length;

            const dateCount = values.filter(
                value => parseChartDate(value) !== null
            ).length;

            const uniqueCount = new Set(
                values.map(String)
            ).size;

            const lowerHeader = header.toLowerCase();

            const dateHeader =
                lowerHeader.includes("date") ||
                lowerHeader.includes("time");

            if (
                dateCount / values.length >= 0.8 &&
                (dateHeader || dateCount / values.length >= 0.8)
            ) {
                dateColumns.push(header);

            } else if (
                numericCount / values.length >= 0.8
            ) {
                numericColumns.push(header);

            } else if (uniqueCount <= 20) {
                categoryColumns.push(header);
            }
        });

        return {
            categoryColumns,
            numericColumns,
            dateColumns
        };
    }


    /* ==========================================
       7. UPDATE SELECT MENUS
    ========================================== */

    function updateChartSelect(selectElement, columns) {

        if (!selectElement) return;

        const previousValue = selectElement.value;

        selectElement.innerHTML = "";

        if (!columns.length) {

            const option = document.createElement("option");

            option.value = "";
            option.textContent = "No suitable column";

            selectElement.appendChild(option);

            return;
        }

        columns.forEach(column => {

            const option = document.createElement("option");

            option.value = column;
            option.textContent = column;

            selectElement.appendChild(option);
        });

        if (columns.includes(previousValue)) {
            selectElement.value = previousValue;
        } else {
            selectElement.value = columns[0];
        }
    }


    /* ==========================================
       8. CHART COLORS AND OPTIONS
    ========================================== */

    function getChartColors() {

        const isDark =
            document.documentElement.getAttribute("data-theme") === "dark";

        return {

            text: isDark ? "#f1f5f9" : "#172033",

            grid: isDark ? "#374151" : "#e5e7eb",

            primary: "#3b82f6",

            secondary: "#14b8a6",

            palette: [
                "#3b82f6",
                "#14b8a6",
                "#f59e0b",
                "#ef4444",
                "#8b5cf6",
                "#ec4899",
                "#06b6d4",
                "#84cc16"
            ]
        };
    }

    function getBaseChartOptions() {

        const colors = getChartColors();

        return {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {

                legend: {
                    labels: {
                        color: colors.text
                    }
                },

                tooltip: {
                    enabled: true
                }
            },

            scales: {

                x: {
                    ticks: {
                        color: colors.text
                    },

                    grid: {
                        color: colors.grid
                    }
                },

                y: {
                    beginAtZero: true,

                    ticks: {
                        color: colors.text
                    },

                    grid: {
                        color: colors.grid
                    }
                }
            }
        };
    }


    /* ==========================================
       9. CHART MANAGEMENT
    ========================================== */

    function destroyChart(chartName) {

        if (chartInstances[chartName]) {

            chartInstances[chartName].destroy();

            chartInstances[chartName] = null;
        }
    }

    function showChartMessage(chartName, message) {

        destroyChart(chartName);

        const canvas = chartElements[chartName];

        const messageElement =
            chartElements[chartName + "Message"];

        if (canvas) {
            canvas.hidden = true;
        }

        if (messageElement) {
            messageElement.textContent = message;
            messageElement.hidden = false;
        }
    }

    function prepareChartCanvas(chartName) {

        const canvas = chartElements[chartName];

        const messageElement =
            chartElements[chartName + "Message"];

        if (canvas) {
            canvas.hidden = false;
        }

        if (messageElement) {
            messageElement.hidden = true;
            messageElement.textContent = "";
        }
    }


    /* ==========================================
       10. CATEGORY FREQUENCY
    ========================================== */

    function getCategoryFrequency(columnName) {

        const counts = new Map();

        uploadedData.forEach(row => {

            const value = row[columnName];

            if (isMissing(value)) return;

            const key = String(value);

            counts.set(
                key,
                (counts.get(key) || 0) + 1
            );
        });

        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1]);
    }


    /* ==========================================
       11. CATEGORY BAR CHART
    ========================================== */

    function createCategoryBarChart(columnName) {

        destroyChart("categoryBar");

        const frequency = getCategoryFrequency(columnName);

        if (!frequency.length) {

            showChartMessage(
                "categoryBar",
                "No category values are available for this column."
            );

            return;
        }

        if (typeof Chart === "undefined") {

            showChartMessage(
                "categoryBar",
                "Chart.js could not be loaded."
            );

            return;
        }

        prepareChartCanvas("categoryBar");

        const colors = getChartColors();

        // Display the top 10 categories.
        const topCategories = frequency.slice(0, 10);

        chartInstances.categoryBar = new Chart(
            chartElements.categoryBar,
            {
                type: "bar",

                data: {

                    labels: topCategories.map(item => item[0]),

                    datasets: [{

                        label: "Number of records",

                        data: topCategories.map(item => item[1]),

                        backgroundColor: colors.primary,

                        borderRadius: 5
                    }]
                },

                options: getBaseChartOptions()
            }
        );
    }


    /* ==========================================
       12. CATEGORY DOUGHNUT CHART
    ========================================== */

    function createCategoryDoughnutChart(columnName) {

        destroyChart("categoryDoughnut");

        const frequency = getCategoryFrequency(columnName);

        if (!frequency.length) {

            showChartMessage(
                "categoryDoughnut",
                "No category values are available for this column."
            );

            return;
        }

        if (typeof Chart === "undefined") {

            showChartMessage(
                "categoryDoughnut",
                "Chart.js could not be loaded."
            );

            return;
        }

        prepareChartCanvas("categoryDoughnut");

        const colors = getChartColors();

        // Top 7 categories + remaining categories grouped as Other.
        const topCategories = frequency.slice(0, 7);

        const remainingCategories = frequency.slice(7);

        const labels = topCategories.map(item => item[0]);

        const values = topCategories.map(item => item[1]);

        if (remainingCategories.length) {

            const otherTotal = remainingCategories.reduce(
                (sum, item) => sum + item[1],
                0
            );

            labels.push("Other");
            values.push(otherTotal);
        }

        const backgroundColors = labels.map(
            (_, index) =>
                colors.palette[index % colors.palette.length]
        );

        chartInstances.categoryDoughnut = new Chart(
            chartElements.categoryDoughnut,
            {
                type: "doughnut",

                data: {

                    labels,

                    datasets: [{

                        data: values,

                        backgroundColor: backgroundColors,

                        borderWidth: 1
                    }]
                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom",

                            labels: {
                                color: colors.text
                            }
                        },

                        tooltip: {
                            enabled: true
                        }
                    }
                }
            }
        );
    }


    /* ==========================================
       13. NUMERICAL HISTOGRAM
    ========================================== */

    function createNumericHistogram(columnName) {

        destroyChart("numericHistogram");

        // Missing and invalid numeric values are excluded.
        const values = uploadedData
            .map(row => getValidNumber(row[columnName]))
            .filter(value => value !== null);

        if (!values.length) {

            showChartMessage(
                "numericHistogram",
                "No valid numerical values were found in this column."
            );

            return;
        }

        if (typeof Chart === "undefined") {

            showChartMessage(
                "numericHistogram",
                "Chart.js could not be loaded."
            );

            return;
        }

        prepareChartCanvas("numericHistogram");

        const min = Math.min(...values);

        const max = Math.max(...values);

        const binCount = max === min
            ? 1
            : Math.min(
                10,
                Math.max(1, Math.ceil(Math.sqrt(values.length)))
            );

        const binSize = max === min
            ? 1
            : (max - min) / binCount;

        const bins = Array(binCount).fill(0);

        values.forEach(value => {

            let index = Math.floor(
                (value - min) / binSize
            );

            // Include the maximum value in the final bin.
            if (index >= binCount) {
                index = binCount - 1;
            }

            bins[index]++;
        });

        function formatBinValue(value) {
            return Number(value.toPrecision(4)).toString();
        }

        const labels = bins.map((_, index) => {

            if (max === min) {
                return formatBinValue(min);
            }

            const start = min + index * binSize;

            const end = index === binCount - 1
                ? max
                : min + (index + 1) * binSize;

            return (
                `${formatBinValue(start)} – ${formatBinValue(end)}`
            );
        });

        const colors = getChartColors();

        chartInstances.numericHistogram = new Chart(
            chartElements.numericHistogram,
            {
                type: "bar",

                data: {

                    labels,

                    datasets: [{

                        label: "Number of values",

                        data: bins,

                        backgroundColor: colors.secondary,

                        borderRadius: 5,

                        maxBarThickness: 65
                    }]
                },

                options: {

                    ...getBaseChartOptions(),

                    plugins: {

                        ...getBaseChartOptions().plugins,

                        legend: {
                            display: false
                        },

                        tooltip: {

                            callbacks: {

                                label: function (context) {
                                    return (
                                        `Frequency: ${formatAxisNumber(context.raw)}`
                                    );
                                }
                            }
                        }
                    },

                    scales: {

                        x: {
                            ...getBaseChartOptions().scales.x,

                            title: {
                                display: true,
                                text: columnName,
                                color: colors.text
                            }
                        },

                        y: {
                            ...getBaseChartOptions().scales.y,

                            title: {
                                display: true,
                                text: "Frequency",
                                color: colors.text
                            },

                            ticks: {
                                ...getBaseChartOptions().scales.y.ticks,
                                precision: 0
                            }
                        }
                    }
                }
            }
        );
    }


    /* ==========================================
       14. TIME-SERIES CHART
    ========================================== */

    function createTimeSeriesChart(dateColumn, numericColumn) {

        destroyChart("timeSeries");

        if (!dateColumn || !numericColumn) {

            showChartMessage(
                "timeSeries",
                "Select both a date column and a numerical column."
            );

            return;
        }

        const groupedData = new Map();

        uploadedData.forEach(row => {

            const date = parseChartDate(row[dateColumn]);

            const value = getValidNumber(row[numericColumn]);

            if (!date || value === null) return;

            // Use local calendar date, not UTC conversion.
            const dateKey = getLocalDateKey(date);

            if (!groupedData.has(dateKey)) {

                groupedData.set(dateKey, {
                    total: 0,
                    count: 0
                });
            }

            const group = groupedData.get(dateKey);

            group.total += value;
            group.count++;
        });

        const sortedDates = [...groupedData.keys()].sort();

        if (!sortedDates.length) {

            showChartMessage(
                "timeSeries",
                "No valid date and numerical value combinations were found."
            );

            return;
        }

        if (typeof Chart === "undefined") {

            showChartMessage(
                "timeSeries",
                "Chart.js could not be loaded."
            );

            return;
        }

        prepareChartCanvas("timeSeries");

        // Daily average of the selected numerical column.
        const averages = sortedDates.map(date => {

            const group = groupedData.get(date);

            return group.total / group.count;
        });

        const colors = getChartColors();

        chartInstances.timeSeries = new Chart(
            chartElements.timeSeries,
            {
                type: "line",

                data: {

                    labels: sortedDates,

                    datasets: [{

                        label: `Average ${numericColumn}`,

                        data: averages,

                        borderColor: colors.primary,

                        backgroundColor: "rgba(59, 130, 246, 0.15)",

                        pointBackgroundColor: colors.primary,

                        pointRadius: 4,

                        pointHoverRadius: 6,

                        fill: true,

                        tension: 0.3
                    }]
                },

                options: {

                    ...getBaseChartOptions(),

                    scales: {

                        x: {
                            ...getBaseChartOptions().scales.x,

                            title: {
                                display: true,
                                text: "Date",
                                color: colors.text
                            }
                        },

                        y: {
                            ...getBaseChartOptions().scales.y,

                            title: {
                                display: true,
                                text: `Average ${numericColumn}`,
                                color: colors.text
                            }
                        }
                    }
                }
            }
        );
    }


    /* ==========================================
       15. GENERATE ALL CHARTS
    ========================================== */

    function generateCharts() {

        if (
            !Array.isArray(uploadedData) ||
            !uploadedData.length
        ) {
            return;
        }

        if (!chartElements.categorySelect) {
            return;
        }

        const {
            categoryColumns,
            numericColumns,
            dateColumns
        } = getChartColumnTypes();

        // Refresh all column selectors.
        updateChartSelect(
            chartElements.categorySelect,
            categoryColumns
        );

        updateChartSelect(
            chartElements.numericSelect,
            numericColumns
        );

        updateChartSelect(
            chartElements.dateSelect,
            dateColumns
        );

        const selectedCategory =
            chartElements.categorySelect.value;

        const selectedNumeric =
            chartElements.numericSelect.value;

        const selectedDate =
            chartElements.dateSelect.value;

        /* ------------------------------------------
           CATEGORY CHARTS
        ------------------------------------------ */

        if (selectedCategory) {

            createCategoryBarChart(selectedCategory);

            createCategoryDoughnutChart(selectedCategory);

        } else {

            showChartMessage(
                "categoryBar",
                "No suitable category column was found."
            );

            showChartMessage(
                "categoryDoughnut",
                "No suitable category column was found."
            );
        }

        /* ------------------------------------------
           NUMERICAL HISTOGRAM
        ------------------------------------------ */

        if (selectedNumeric) {

            createNumericHistogram(selectedNumeric);

        } else {

            showChartMessage(
                "numericHistogram",
                "No suitable numerical column was found."
            );
        }

        /* ------------------------------------------
           TIME-SERIES CHART
        ------------------------------------------ */

        if (selectedDate && selectedNumeric) {

            createTimeSeriesChart(
                selectedDate,
                selectedNumeric
            );

        } else {

            showChartMessage(
                "timeSeries",
                "A valid date column and numerical column are required."
            );
        }
    }


    /* ==========================================
       16. REFRESH CHARTS AFTER THEME CHANGE
    ========================================== */

    window.refreshChartsTheme = function () {

        if (
            Array.isArray(uploadedData) &&
            uploadedData.length
        ) {
            generateCharts();
        }
    };


    /* ==========================================
       17. INITIALIZE DASHBOARD
    ========================================== */

    setupChartsSection();

    // Make chart generation accessible to script.js.
    window.generateCharts = generateCharts;

});
