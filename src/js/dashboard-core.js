const commandModal = document.getElementById('commandPaletteModal');
const searchInput = document.getElementById('paletteSearch');
const openCommandBtn = document.getElementById('openCommandBtn');

// Toggle Modal visibility function
function toggleModal(show) {
    if (show) {
        commandModal.classList.add('visible-flex');
        setTimeout(() => searchInput.focus(), 50);
    } else {
        commandModal.classList.remove('visible-flex');
        searchInput.blur();
    }
}

// Intercept keyboard commands
window.addEventListener('keydown', (e) => {
    // Ctrl + K or Cmd + K
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault(); // Block standard browser default shortcuts
        const isVisible = commandModal.classList.contains('visible-flex');
        toggleModal(!isVisible);
    }

    // Escape key to close the menu cleanly
    if (e.key === 'Escape' && commandModal.classList.contains('visible-flex')) {
        toggleModal(false);
    }
});

// Open via search hint click
openCommandBtn.addEventListener('click', () => {
    toggleModal(true);
});

// Close when clicking outside the modal content
commandModal.addEventListener('click', (e) => {
    if (e.target === commandModal) {
        toggleModal(false);
    }
});

// Command Palette Search Filter
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const items = document.querySelectorAll('.result-item');
    items.forEach(item => {
        const text = item.innerText.toLowerCase();
        if (text.includes(term)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
});

/* --- New Features Added --- */

// 1. Export Data to CSV
const exportBtn = document.getElementById('exportDataBtn');
if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        // Mock CSV generation based on dataset A
        const headers = "Time,Value\n";
        const rows = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
            .map((time, i) => `${time},${Math.floor(Math.random() * 100)}`)
            .join('\n');
        
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', 'nexus_telemetry_export.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Add visual feedback
        exportBtn.innerHTML = '<i data-lucide="check"></i>';
        lucide.createIcons();
        if (window.showToast) window.showToast('Data Exported', 'nexus_telemetry_export.csv generated successfully.', 'success');
        setTimeout(() => {
            exportBtn.innerHTML = '<i data-lucide="download"></i>';
            lucide.createIcons();
        }, 2000);
    });
}

// 2. Real-time Live Data Simulation
function startLiveSimulation() {
    const bandwidthVal = document.getElementById('bandwidthValue');
    const bandwidthTrend = document.getElementById('bandwidthTrend');
    const tableBody = document.getElementById('eventLogBody');

    // Simulate Bandwidth KPI fluctuations
    setInterval(() => {
        const current = parseFloat(bandwidthVal.innerText);
        const fluctuation = (Math.random() * 10 - 5); // between -5 and +5
        const newVal = (current + fluctuation).toFixed(1);
        bandwidthVal.innerText = newVal;

        if (fluctuation > 0) {
            bandwidthTrend.className = 'kpi-trend positive';
            bandwidthTrend.innerHTML = `<i data-lucide="trending-up"></i> +${(Math.random() * 2).toFixed(1)}%`;
        } else {
            bandwidthTrend.className = 'kpi-trend negative';
            bandwidthTrend.innerHTML = `<i data-lucide="trending-down"></i> ${(Math.random() * 2).toFixed(1)}%`;
        }
        lucide.createIcons();
    }, 2500);

    // Simulate Random New Event Log Rows
    const events = ['DDoS Mitigation', 'Database Sync', 'Auth Token Expired', 'Load Balancer Shift'];
    const statuses = ['success', 'warning', 'error'];
    
    setInterval(() => {
        // Create new row
        const newRow = document.createElement('tr');
        
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        
        const eventName = events[Math.floor(Math.random() * events.length)];
        const statusType = statuses[Math.floor(Math.random() * statuses.length)];
        const node = `N-${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`;

        newRow.innerHTML = `
            <td>${timeStr}</td>
            <td>${eventName}</td>
            <td><span class="status ${statusType}">${statusType.toUpperCase()}</span></td>
            <td>${node}</td>
        `;

        // Prepend to body
        if (tableBody) {
            tableBody.prepend(newRow);
            // Remove the last row to keep table size consistent (5 rows)
            if (tableBody.children.length > 5) {
                tableBody.removeChild(tableBody.lastElementChild);
            }
        }
        
        // Randomly trigger a toast for "error" statuses to simulate critical alerts
        if (statusType === 'error' && Math.random() > 0.5) {
            if (window.showToast) window.showToast('System Alert', `${eventName} detected on ${node}`, 'error');
        }
    }, 5000); // Every 5 seconds
}

// 3. Global Toast Notification Engine
window.showToast = function(title, message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';

    toast.innerHTML = `
        <div class="toast-icon"><i data-lucide="${iconName}"></i></div>
        <div class="toast-content">
            <span class="toast-title">${title}</span>
            <span class="toast-msg">${message}</span>
        </div>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => container.removeChild(toast), 300);
    }, 4000);
}

// Start simulation once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    startLiveSimulation();
    
    // --- Live Clock & Uptime ---
    const clockEl = document.getElementById('liveClock');
    const uptimeEl = document.getElementById('systemUptime');
    let uptimeMinutes = 0;
    
    setInterval(() => {
        const now = new Date();
        clockEl.innerText = now.toLocaleTimeString('en-US', { hour12: false });
    }, 1000);
    
    setInterval(() => {
        uptimeMinutes++;
        const h = Math.floor(uptimeMinutes / 60);
        const m = uptimeMinutes % 60;
        uptimeEl.innerText = `${h}h ${m}m`;
    }, 60000); // Every minute
    
    // --- Settings Drawer Logic ---
    const settingsBtn = document.getElementById('openSettingsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const settingsDrawer = document.getElementById('settingsDrawer');
    
    if (settingsBtn && settingsDrawer) {
        settingsBtn.addEventListener('click', () => {
            settingsDrawer.classList.add('open');
        });
        closeSettingsBtn.addEventListener('click', () => {
            settingsDrawer.classList.remove('open');
        });
        
        // Setup Toggles (including Theme Switcher)
        const themeToggle = document.querySelector('.setting-item:first-child .toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const isDark = themeToggle.classList.contains('active');
                if (isDark) {
                    document.documentElement.setAttribute('data-theme', 'light');
                    themeToggle.classList.remove('active');
                    if(window.showToast) window.showToast('Theme Updated', 'Light mode activated.', 'success');
                } else {
                    document.documentElement.removeAttribute('data-theme');
                    themeToggle.classList.add('active');
                    if(window.showToast) window.showToast('Theme Updated', 'Dark mode activated.', 'success');
                }
            });
        }
        
        // Other generic toggles
        document.querySelectorAll('.setting-item:not(:first-child) .toggle').forEach(t => {
            t.addEventListener('click', () => {
                t.classList.toggle('active');
            });
        });
    }

    // --- Drag and Drop Layout Logic ---
    const editLayoutBtn = document.getElementById('editLayoutBtn');
    let isEditMode = false;
    
    if (editLayoutBtn) {
        editLayoutBtn.addEventListener('click', () => {
            isEditMode = !isEditMode;
            document.body.classList.toggle('edit-mode');
            
            const draggables = document.querySelectorAll('.kpi-card, .chart-container');
            
            if (isEditMode) {
                editLayoutBtn.classList.add('text-cyan');
                if(window.showToast) window.showToast('Edit Mode Enabled', 'You can now drag and drop cards to reorder them.', 'info');
                
                draggables.forEach(card => {
                    card.setAttribute('draggable', 'true');
                    card.addEventListener('dragstart', handleDragStart);
                    card.addEventListener('dragend', handleDragEnd);
                });
            } else {
                editLayoutBtn.classList.remove('text-cyan');
                if(window.showToast) window.showToast('Edit Mode Disabled', 'Layout locked.', 'success');
                
                draggables.forEach(card => {
                    card.removeAttribute('draggable');
                    card.removeEventListener('dragstart', handleDragStart);
                    card.removeEventListener('dragend', handleDragEnd);
                });
            }
        });
    }

    let draggedCard = null;

    function handleDragStart(e) {
        draggedCard = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
        draggedCard = null;
    }

    // Handle Drag Over for Grid Containers
    const gridContainers = document.querySelectorAll('.kpi-strip, .bottom-grid, .workspace');
    gridContainers.forEach(container => {
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!isEditMode || !draggedCard) return;
            
            // Only allow dragging within similar containers to avoid breaking layout completely
            if (draggedCard.classList.contains('kpi-card') && !container.classList.contains('kpi-strip')) return;
            if (draggedCard.classList.contains('chart-container') && container.classList.contains('kpi-strip')) return;

            const afterElement = getDragAfterElement(container, e.clientX, e.clientY);
            if (afterElement == null) {
                container.appendChild(draggedCard);
            } else {
                container.insertBefore(draggedCard, afterElement);
            }
        });
    });

    function getDragAfterElement(container, x, y) {
        const draggableElements = [...container.querySelectorAll('.kpi-card:not(.dragging), .chart-container:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            // Determine orientation of grid
            if (container.classList.contains('kpi-strip') || container.classList.contains('bottom-grid')) {
                // Horizontal comparison
                const offset = x - box.left - box.width / 2;
                if (offset < 0 && offset > closest.offset) {
                    return { offset: offset, element: child };
                } else {
                    return closest;
                }
            } else {
                // Vertical comparison
                const offset = y - box.top - box.height / 2;
                if (offset < 0 && offset > closest.offset) {
                    return { offset: offset, element: child };
                } else {
                    return closest;
                }
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // --- Custom Right-Click Context Menu ---
    const contextMenu = document.getElementById('contextMenu');
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        
        // Calculate position
        let x = e.clientX;
        let y = e.clientY;
        
        // Prevent going off-screen
        const menuWidth = 200;
        const menuHeight = 150;
        if (x + menuWidth > window.innerWidth) x -= menuWidth;
        if (y + menuHeight > window.innerHeight) y -= menuHeight;
        
        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.classList.add('show');
    });

    document.addEventListener('click', (e) => {
        if (!contextMenu.contains(e.target)) {
            contextMenu.classList.remove('show');
        }
    });

    // Mock Context Menu Actions
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', () => {
            contextMenu.classList.remove('show');
            if(window.showToast) window.showToast('Action Triggered', item.innerText.trim(), 'success');
        });
    });
});
