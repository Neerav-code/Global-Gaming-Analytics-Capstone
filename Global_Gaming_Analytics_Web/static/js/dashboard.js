const charts = {};

const palette = [
    '#55a6ff', '#4ed7dd', '#9b82ff', '#f3a35d',
    '#51c8a5', '#f17eae', '#8badd9', '#d9b56b',
    '#b5d87b', '#e78577'
];

const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
        legend: {
            labels: {
                color: '#94a4b8',
                boxWidth: 10,
                boxHeight: 10,
                font: {
                    family: 'DM Sans',
                    size: 10
                }
            }
        },

        tooltip: {
            backgroundColor: '#111b27',
            borderColor: '#2a3a4d',
            borderWidth: 1,
            titleColor: '#eaf2fb',
            bodyColor: '#9eb0c4',
            padding: 10
        }
    },

    scales: {
        x: {
            grid: {
                color: '#202b39'
            },
            ticks: {
                color: '#8292a6',
                font: {
                    size: 9
                }
            },
            border: {
                color: '#293646'
            }
        },

        y: {
            grid: {
                color: '#202b39'
            },
            ticks: {
                color: '#8292a6',
                font: {
                    size: 9
                }
            },
            border: {
                color: '#293646'
            }
        }
    }
};


// Create or update chart
function makeChart(id, type, data, options = {}) {

    if (charts[id]) {
        charts[id].destroy();
    }

    const canvas = document.getElementById(id);

    if (!canvas) {
        console.warn(`Canvas not found: ${id}`);
        return;
    }

    charts[id] = new Chart(canvas, {
        type: type,
        data: data,
        options: options
    });
}


// Format numbers
const fmt = (n) =>
    Number(n || 0).toLocaleString(undefined, {
        maximumFractionDigits: 2
    });


// Initialize dashboard
async function init() {

    const response = await fetch('/api/options');
    const opts = await response.json();

    populate('genreFilter', opts.genres);
    populate('platformFilter', opts.platforms);

    const start = document.getElementById('startYear');
    const end = document.getElementById('endYear');

    start.min = opts.min_year;
    end.min = opts.min_year;

    start.max = opts.max_year;
    end.max = opts.max_year;

    start.value = opts.min_year;
    end.value = opts.max_year;

    yearLabels();

    // Filter event listeners
    start.addEventListener('input', refresh);
    end.addEventListener('input', refresh);

    document.getElementById('genreFilter')
        .addEventListener('change', refresh);

    document.getElementById('platformFilter')
        .addEventListener('change', refresh);


    // Reset filters
    document.getElementById('resetFilters')
        .addEventListener('click', () => {

            start.value = opts.min_year;
            end.value = opts.max_year;

            document.getElementById('genreFilter').value = 'All';
            document.getElementById('platformFilter').value = 'All';

            yearLabels();
            refresh();
        });


    // Search table
    document.getElementById('tableSearch')
        .addEventListener('input', () => {
            renderTable(window.latestData);
        });


    // Initial dashboard load
    refresh();
}


// Populate dropdown options
function populate(id, items) {

    const el = document.getElementById(id);

    el.innerHTML = items.map(item =>
        `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`
    ).join('');
}


// Escape HTML to prevent HTML injection
function escapeHtml(value) {

    return String(value).replace(/[&<>"']/g, char => {

        const replacements = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return replacements[char];
    });
}


// Update year labels
function yearLabels() {

    document.getElementById('startYearLabel').textContent =
        document.getElementById('startYear').value;

    document.getElementById('endYearLabel').textContent =
        document.getElementById('endYear').value;
}


// Refresh dashboard data
async function refresh() {

    let startYear = Number(
        document.getElementById('startYear').value
    );

    let endYear = Number(
        document.getElementById('endYear').value
    );


    // Prevent start year from exceeding end year
    if (startYear > endYear) {

        if (document.activeElement.id === 'startYear') {
            document.getElementById('endYear').value = startYear;
        } else {
            document.getElementById('startYear').value = endYear;
        }

        startYear = Number(
            document.getElementById('startYear').value
        );

        endYear = Number(
            document.getElementById('endYear').value
        );
    }


    yearLabels();


    // Get filter values
    const params = new URLSearchParams({
        start: startYear,
        end: endYear,
        genre: document.getElementById('genreFilter').value,
        platform: document.getElementById('platformFilter').value
    });


    // Fetch filtered data from Flask backend
    const response = await fetch('/api/dashboard?' + params);

    const data = await response.json();

    window.latestData = data;


    // Update dashboard
    updateKpis(data.kpis);
    drawCharts(data);
    renderTable(data);
}


// Update KPI cards
function updateKpis(kpis) {

    document.getElementById('kpiSales').textContent =
        fmt(kpis.global_sales) + ' M';

    document.getElementById('kpiRecords').textContent =
        fmt(kpis.records);

    document.getElementById('kpiGames').textContent =
        fmt(kpis.games);

    document.getElementById('kpiPlatforms').textContent =
        fmt(kpis.platforms);
}


// Draw charts
function drawCharts(data) {

    // Top 10 games
    const labels = data.top_games.map(item => item.label);
    const values = data.top_games.map(item => item.value);

    makeChart(
        'topGamesChart',
        'bar',
        {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: '#398fe0',
                hoverBackgroundColor: '#69b8ff',
                borderRadius: 5,
                barThickness: 15
            }]
        },
        {
            ...commonOptions,
            indexAxis: 'y',

            plugins: {
                ...commonOptions.plugins,
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    ...commonOptions.scales.x,
                    title: {
                        display: true,
                        text: 'Global sales (millions)',
                        color: '#8292a6'
                    }
                },

                y: {
                    ...commonOptions.scales.y,
                    ticks: {
                        color: '#c0ccda',
                        font: {
                            size: 10
                        }
                    }
                }
            }
        }
    );


    // Genre sales
    makeChart(
        'genreChart',
        'doughnut',
        {
            labels: data.genre_sales.map(item => item.label),

            datasets: [{
                data: data.genre_sales.map(item => item.value),
                backgroundColor: palette,
                borderColor: '#121a25',
                borderWidth: 3,
                hoverOffset: 5
            }]
        },
        {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '64%',

            plugins: {
                legend: {
                    position: 'bottom',

                    labels: {
                        color: '#93a3b6',
                        padding: 12,
                        font: {
                            size: 9
                        },
                        boxWidth: 9
                    }
                },

                tooltip: commonOptions.plugins.tooltip
            }
        }
    );


    // Platform sales
    makeChart(
        'platformChart',
        'bar',
        {
            labels: data.platform_sales.map(item => item.label),

            datasets: [{
                data: data.platform_sales.map(item => item.value),
                backgroundColor: '#4e9de8',
                borderRadius: 4
            }]
        },
        {
            ...commonOptions,

            plugins: {
                ...commonOptions.plugins,
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    ...commonOptions.scales.x,
                    ticks: {
                        color: '#8292a6',
                        maxRotation: 45,
                        minRotation: 30
                    }
                },

                y: commonOptions.scales.y
            }
        }
    );


    // Regional sales
    makeChart(
        'regionChart',
        'bar',
        {
            labels: data.regional_sales.map(item =>
                item.label.replace('_Sales', '')
            ),

            datasets: [{
                label: 'Sales (millions)',

                data: data.regional_sales.map(item => item.value),

                backgroundColor: [
                    '#55a6ff',
                    '#4ed7dd',
                    '#9b82ff',
                    '#f3a35d'
                ],

                borderRadius: 5
            }]
        },
        {
            ...commonOptions,

            plugins: {
                ...commonOptions.plugins,
                legend: {
                    display: false
                }
            }
        }
    );


    // Yearly sales trend
    makeChart(
        'yearChart',
        'line',
        {
            labels: data.yearly_sales.map(item => item.year),

            datasets: [{
                label: 'Sales (M)',

                data: data.yearly_sales.map(item => item.sales),

                borderColor: '#55a6ff',
                backgroundColor: '#55a6ff20',
                fill: true,
                tension: 0.28,
                pointRadius: 1.5,
                pointHoverRadius: 5
            }]
        },
        {
            ...commonOptions,

            plugins: {
                ...commonOptions.plugins,
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    ...commonOptions.scales.x,
                    ticks: {
                        color: '#8292a6',
                        maxTicksLimit: 14
                    }
                },

                y: commonOptions.scales.y
            }
        }
    );
}


// Render searchable table
function renderTable(data) {

    if (!data || !data.table) {
        return;
    }

    const query = document.getElementById('tableSearch')
        .value.toLowerCase();

    const rows = data.table
        .filter(row =>
            String(row.Name).toLowerCase().includes(query)
        )
        .slice(0, 50);


    document.getElementById('gameTable').innerHTML =
        rows.map(row => `
            <tr>
                <td>${escapeHtml(row.Name)}</td>
                <td>${escapeHtml(row.Platform)}</td>
                <td>${row.Year || '—'}</td>
                <td>${escapeHtml(row.Genre)}</td>
                <td>${escapeHtml(row.Publisher)}</td>
                <td>${fmt(row.Global_Sales)}</td>
            </tr>
        `).join('');


    document.getElementById('tableCount').textContent =
        `Showing ${rows.length} records (top sales rows)`;
}


// Start dashboard
init().catch(error => {

    console.error(error);

    document.body.innerHTML += `
        <p style="padding:30px;color:#f88">
            Unable to load dashboard data.
            Check that data/vgsales.csv is present
            and columns match the expected format.
        </p>
    `;
});