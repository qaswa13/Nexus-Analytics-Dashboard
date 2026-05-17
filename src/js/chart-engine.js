// Global Chart instances
let metricsChart;
let donutChart;

// Data definitions
const datasetA = [65, 59, 80, 81, 56, 55, 40, 72, 85, 90, 78, 60];
const datasetB = [28, 48, 40, 19, 86, 27, 90, 65, 45, 30, 50, 70];

function initializeCharts() {
    // Chart.js global defaults for dark theme
    Chart.defaults.color = '#94A3B8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // 1. Primary Line Chart
    const lineCtx = document.getElementById('analyticsCanvas').getContext('2d');
    
    // Create a gradient for the line chart fill
    const gradient = lineCtx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.2)');   // cyan
    gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');

    metricsChart = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
            datasets: [{
                label: 'System Load Metrics',
                data: datasetA,
                borderColor: '#06B6D4', // Cyan accent
                backgroundColor: gradient,
                fill: true,
                tension: 0.4, // Smooth bezier curves
                borderWidth: 2,
                pointBackgroundColor: '#0F172A',
                pointBorderColor: '#06B6D4',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: { 
                legend: { 
                    display: true,
                    position: 'top',
                    labels: { color: '#F8FAFC' } 
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    titleColor: '#F8FAFC',
                    bodyColor: '#F8FAFC',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    }
                }
            }
        }
    });

    // 2. Breakdown Donut Chart
    const donutCtx = document.getElementById('donutCanvas').getContext('2d');
    
    donutChart = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
            labels: ['API Traffic', 'Web Socket', 'Static Assets', 'Database'],
            datasets: [{
                data: [45, 25, 20, 10],
                backgroundColor: [
                    '#06B6D4', // Cyan
                    '#10B981', // Green
                    '#6366F1', // Indigo
                    '#8B5CF6'  // Purple
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#F8FAFC',
                        usePointStyle: true,
                        padding: 20
                    }
                }
            }
        }
    });
}

// Interactive filter toggle trigger
document.getElementById('dataToggleBtn').addEventListener('click', (e) => {
    // Switch chart data on the fly with a built-in animation
    const isCurrentSetA = metricsChart.data.datasets[0].data === datasetA;
    
    // Update data and label
    metricsChart.data.datasets[0].data = isCurrentSetA ? datasetB : datasetA;
    metricsChart.data.datasets[0].label = isCurrentSetA ? 'Network Throughput' : 'System Load Metrics';
    
    // Smoothly transition colors
    const newColor = isCurrentSetA ? '#10B981' : '#06B6D4'; // Switch to green for B, back to cyan for A
    metricsChart.data.datasets[0].borderColor = newColor;
    metricsChart.data.datasets[0].pointBorderColor = newColor;

    // Update gradient
    const ctx = document.getElementById('analyticsCanvas').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    const rbgColor = isCurrentSetA ? '16, 185, 129' : '6, 182, 212';
    gradient.addColorStop(0, `rgba(${rbgColor}, 0.2)`);
    gradient.addColorStop(1, `rgba(${rbgColor}, 0)`);
    metricsChart.data.datasets[0].backgroundColor = gradient;

    metricsChart.update(); // Native smooth redraw animation
    
    // Add visual feedback to button
    const btn = e.target;
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => btn.style.transform = 'none', 150);
});

// Real-time Chart Animation Logic
function startLiveChart() {
    setInterval(() => {
        if (!metricsChart) return;
        
        const dataSet = metricsChart.data.datasets[0].data;
        const labels = metricsChart.data.labels;
        
        // Remove oldest data point (leftmost)
        dataSet.shift();
        labels.shift();

        // Generate a new realistic value based on the previous one
        const lastVal = dataSet[dataSet.length - 1];
        let newVal = lastVal + (Math.random() * 20 - 10); 
        // Clamp bounds
        if (newVal > 100) newVal = 95;
        if (newVal < 10) newVal = 20;

        // Generate next timestamp label
        const now = new Date();
        const nextTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // Push new data point to the right
        dataSet.push(Math.round(newVal));
        labels.push(nextTime);

        // Tell Chart.js to re-render with a smooth transition
        metricsChart.update();
    }, 3000);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    setTimeout(startLiveChart, 1000);
});
