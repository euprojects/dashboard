// Activity color mapping
const activityColors = {
    'Work': 'work',
    'Play': 'play',
    'Study': 'study',
    'Exercise': 'exercise',
    'Social': 'social',
    'Self Care': 'selfcare'
};

// Current timeframe state
let currentTimeframe = 'weekly';

// Fallback data in case fetch fails
const fallbackData = [
  {
    "title": "Work",
    "timeframes": {
      "daily": { "current": 5, "previous": 7 },
      "weekly": { "current": 32, "previous": 36 }
    }
  },
  {
    "title": "Play",
    "timeframes": {
      "daily": { "current": 1, "previous": 2 },
      "weekly": { "current": 10, "previous": 8 }
    }
  },
  {
    "title": "Study",
    "timeframes": {
      "daily": { "current": 0, "previous": 1 },
      "weekly": { "current": 4, "previous": 7 }
    }
  },
  {
    "title": "Exercise",
    "timeframes": {
      "daily": { "current": 1, "previous": 1 },
      "weekly": { "current": 4, "previous": 5 }
    }
  },
  {
    "title": "Social",
    "timeframes": {
      "daily": { "current": 1, "previous": 3 },
      "weekly": { "current": 5, "previous": 10 }
    }
  },
  {
    "title": "Self Care",
    "timeframes": {
      "daily": { "current": 0, "previous": 1 },
      "weekly": { "current": 2, "previous": 2 }
    }
  }
];

// Load data from JSON file
async function loadData() {
    try {
        const response = await fetch('./data.json');
        if (!response.ok) {
            throw new Error(`Failed to load data: ${response.status}`);
        }
        const data = await response.json();
        console.log('Data loaded successfully:', data);
        return data;
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback: try to load with absolute path
        try {
            const response = await fetch('/data.json');
            if (response.ok) {
                const data = await response.json();
                console.log('Data loaded with absolute path');
                return data;
            }
        } catch (e) {
            console.error('Fallback also failed:', e);
        }
        // Use fallback data if fetch completely fails
        console.log('Using fallback data');
        return fallbackData;
    }
}

// Format hours text
function formatHours(hours) {
    if (hours === 0) {
        return '0hr';
    }
    if (hours === 1) {
        return '1hr';
    }
    return `${hours}hrs`;
}

// Get previous period label
function getPreviousPeriodLabel(timeframe) {
    return timeframe === 'daily' ? 'Yesterday' : 'Last Week';
}

// Create activity card HTML
function createActivityCard(activity, timeframe) {
    if (!activity || !activity.timeframes || !activity.timeframes[timeframe]) {
        console.error('Invalid activity data:', activity);
        return '';
    }
    
    const timeData = activity.timeframes[timeframe];
    const colorClass = activityColors[activity.title] || '';
    const currentHours = formatHours(timeData.current);
    const previousHours = formatHours(timeData.previous);
    const previousLabel = getPreviousPeriodLabel(timeframe);
    
    return `
        <div class="activity-card">
            <div class="activity-card-header ${colorClass}"></div>
            <div class="activity-card-content">
                <div class="activity-card-header-row">
                    <h3 class="activity-title">${activity.title}</h3>
                    <span class="activity-menu">⋯</span>
                </div>
                <div class="activity-time">${currentHours}</div>
                <div class="activity-previous">${previousLabel} - ${previousHours}</div>
            </div>
        </div>
    `;
}

// Render activities
function renderActivities(activities, timeframe) {
    const grid = document.getElementById('activitiesGrid');
    if (!grid) {
        console.error('Activities grid element not found');
        return;
    }
    
    if (!activities || activities.length === 0) {
        console.error('No activities to render');
        grid.innerHTML = '<p style="color: white; padding: 20px;">Немає даних для відображення</p>';
        return;
    }
    
    console.log(`Rendering ${activities.length} activities for ${timeframe} view`);
    const cardsHTML = activities
        .map(activity => createActivityCard(activity, timeframe))
        .filter(card => card !== '') // Filter out empty cards
        .join('');
    
    grid.innerHTML = cardsHTML;
    console.log('Activities rendered successfully');
}

// Update timeframe buttons
function updateTimeframeButtons(timeframe) {
    const buttons = document.querySelectorAll('.timeframe-btn');
    buttons.forEach(btn => {
        if (btn.dataset.timeframe === timeframe) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Initialize the dashboard
async function initDashboard() {
    const activities = await loadData();
    
    // Check if data was loaded
    if (!activities || activities.length === 0) {
        console.error('No activities data loaded');
        const grid = document.getElementById('activitiesGrid');
        if (grid) {
            grid.innerHTML = '<p style="color: white;">Помилка завантаження даних</p>';
        }
        return;
    }
    
    // Set up timeframe buttons
    const buttons = document.querySelectorAll('.timeframe-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentTimeframe = btn.dataset.timeframe;
            updateTimeframeButtons(currentTimeframe);
            renderActivities(activities, currentTimeframe);
        });
    });
    
    // Initial render with weekly view
    updateTimeframeButtons(currentTimeframe);
    renderActivities(activities, currentTimeframe);
}

// Start the dashboard when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}

