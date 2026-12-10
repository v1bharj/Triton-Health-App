// Find the form, text box, list, and feedback message in index.html.
const activityForm = document.querySelector('#activity-form');
const activityInput = document.querySelector('#activity-title');
const activityList = document.querySelector('#activity-list');
const activityStatus = document.querySelector('#activity-status');

// Keep personal activities separate from saved campus events.
const activitiesStorageKey = 'triton-personal-activities';
let activities = [];
let activitiesLoaded = true;

try {
  // Convert the browser's saved text back into a list.
  const savedText = localStorage.getItem(activitiesStorageKey);
  activities = savedText ? JSON.parse(savedText) : [];

  if (!Array.isArray(activities) || !activities.every(function (activity) {
    return activity && typeof activity.id === 'string' &&
      typeof activity.title === 'string';
  })) {
    throw new Error('The saved activities have an unexpected format.');
  }
} catch (error) {
  // Avoid overwriting existing data if it could not be read.
  activitiesLoaded = false;
  activities = [];
  activityStatus.textContent = 'Saved activities could not be loaded. Try refreshing.';
  activityForm.querySelector('button').disabled = true;
}

// Save a proposed list first. Only update the page if saving succeeds.
function saveActivities(updatedActivities, message) {
  try {
    localStorage.setItem(activitiesStorageKey, JSON.stringify(updatedActivities));
    activities = updatedActivities;
    renderActivities();
    activityStatus.textContent = message;
    return true;
  } catch (error) {
    activityStatus.textContent = 'Your browser could not save this change. Please try again.';
    return false;
  }
}

// Rebuild the visible list from our activities array.
function renderActivities() {
  activityList.replaceChildren();

  if (activities.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = activitiesLoaded ? 'No activities yet. Add your first one above!' : 'Activities unavailable.';
    activityList.appendChild(emptyMessage);
    return;
  }

  activities.forEach(function (activity) {
    const listItem = document.createElement('li');
    const title = document.createElement('span');

    // textContent displays input as text rather than interpreting it as HTML.
    title.textContent = activity.title;

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', 'Remove ' + activity.title);

    removeButton.addEventListener('click', function () {
      // filter creates a new list without the activity we clicked.
      const remainingActivities = activities.filter(function (item) {
        return item.id !== activity.id;
      });
      if (saveActivities(remainingActivities, 'Activity removed.')) {
        activityInput.focus();
      }
    });

    listItem.append(title, removeButton);
    activityList.appendChild(listItem);
  });
}

activityForm.addEventListener('submit', function (event) {
  // Keep submitting the form from refreshing the whole page.
  event.preventDefault();
  if (!activitiesLoaded) return;

  // trim removes accidental spaces at the beginning and end.
  const title = activityInput.value.trim();
  if (!title) {
    activityStatus.textContent = 'Enter an activity first.';
    activityInput.focus();
    return;
  }

  const newActivity = {
    id: Date.now().toString() + '-' + Math.random().toString(36).slice(2),
    title: title
  };

  // concat makes a new list with the new activity at the end.
  if (saveActivities(activities.concat(newActivity), 'Activity saved.')) {
    activityForm.reset();
    activityInput.focus();
  }
});

// Display saved activities when the page opens.
renderActivities();
