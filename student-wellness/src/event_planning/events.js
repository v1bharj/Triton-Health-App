// Find the dropdown, button, and event container in our HTML.
const categorySelect = document.querySelector('#event-category');
const filterButton = document.querySelector('#filter-events');
const widgetContainer = document.querySelector(
  '#localist-widget-99876118'
);

// UCSD uses numeric IDs to identify event categories.
const categoryIds = {
  wellness: '48402145555147',
  sports: '48402145540806',
  social: '49515818070981'
};

// This audience ID is included in your generated widget code.
const studentsId = '49551717912764';

// Remember the widget script so we can replace it later.
let widgetScript = null;

// This function loads events for the currently selected category.
function loadEvents() {
  // Read the selected option: all, wellness, sports, or social.
  const selectedCategory = categorySelect.value;

  // Start with all three event categories.
  let selectedIds =
    categoryIds.wellness + ',' +
    categoryIds.sports + ',' +
    categoryIds.social;

  // If one category was chosen, use only that category's ID.
  if (selectedCategory !== 'all') {
    selectedIds = categoryIds[selectedCategory];
  }

  // Include the Students audience setting.
  selectedIds = selectedIds + ',' + studentsId;

  // Remove the previous script, if we already loaded one.
  if (widgetScript !== null) {
    widgetScript.remove();
  }

  // Clear the previous event listings.
  widgetContainer.textContent = 'Loading events…';

  // Temporarily prevent repeated clicks while the script loads.
  filterButton.disabled = true;
  filterButton.textContent = 'Loading…';

  // Build the settings for UCSD's widget URL.
  const settings = new URLSearchParams({
    schools: 'ucsd',
    types: selectedIds,
    days: '90',
    num: '40',
    hide_past: '1',
    container: widgetContainer.id,
    template: 'modern'
  });

  // Create a new script element with those settings.
  widgetScript = document.createElement('script');
  widgetScript.src =
    'https://calendar.ucsd.edu/widget/view?' + settings.toString();

  // Restore the button after the script has loaded.
  widgetScript.onload = function () {
    filterButton.disabled = false;
    filterButton.textContent = 'Show events';
  };

  // Show a helpful message if the script cannot load.
  widgetScript.onerror = function () {
    widgetContainer.textContent =
      'Events could not load. Check your connection and try again.';

    filterButton.disabled = false;
    filterButton.textContent = 'Show events';
  };

  // Adding the script to the page makes the browser load it.
  document.body.appendChild(widgetScript);
}

// Run loadEvents whenever someone clicks the button.
filterButton.addEventListener('click', loadEvents);

// Also load events when the page first opens.
loadEvents();

// Add a Save button to each event card in the widget.
function addSaveButtons() {
  const eventCards = widgetContainer.querySelectorAll('.lw_event_item');

  eventCards.forEach(function (card) {
    // Skip cards that already have our button.
    if (card.querySelector('.save-event-button')) {
      return;
    }

    // Find the event's title/link and its displayed date.
    const titleLink = card.querySelector('.lw_event_item_title a');
    const dateElement = card.querySelector('.lw_event_item_date');

    // Skip a card if its expected details are missing.
    if (!titleLink || !dateElement) {
      return;
    }

    // Create a button inside this event card.
    const saveButton = document.createElement('button');
    saveButton.type = 'button';
    saveButton.className = 'save-event-button';
    saveButton.textContent = 'Save event';

    // Run this code when the student clicks this card's button.
    saveButton.addEventListener('click', function () {
      // Remove tracking settings from the event's link.
      const eventUrl = new URL(titleLink.href);
      eventUrl.search = '';
      eventUrl.hash = '';

      // Keep the date exactly as the widget displays it.
      // Replace extra spaces and line breaks with single spaces.
      const dateText = dateElement.textContent.replace(/\s+/g, ' ').trim();

      // Group this event's details into one JavaScript object.
      const selectedEvent = {
        id: eventUrl.href + '|' + dateText,
        title: titleLink.textContent.trim(),
        dateText: dateText,
        url: eventUrl.href
      };

      try {
        // Read the saved list, or start an empty list.
        const storedText = localStorage.getItem('triton-saved-events');
        const savedEvents = storedText ? JSON.parse(storedText) : [];

        // Stop if the saved data isn't a list.
        if (!Array.isArray(savedEvents)) {
          throw new Error('Saved events must be a list.');
        }

        // Check whether this event is already saved.
        const alreadySaved = savedEvents.some(function (event) {
          return event && event.id === selectedEvent.id;
        });

        // Only add it if it isn't already in the list.
        if (!alreadySaved) {
          savedEvents.push(selectedEvent);

          // Browser storage holds text, so convert the list into JSON text.
          localStorage.setItem(
            'triton-saved-events',
            JSON.stringify(savedEvents)
          );
        }

        // Confirm the result on the button.
        saveButton.textContent = 'Saved ✓';
      } catch (error) {
        // Don't claim success if browser storage fails.
        saveButton.textContent = 'Could not save — try again';
        console.error('Unable to save event:', error);
      }
    });

    // Put the button underneath the card's event details.
    const cardContent = card.querySelector('.lw_event_content');
    (cardContent || card).appendChild(saveButton);
  });
}

// The UCSD widget loads its cards after our page loads.
// Watch for newly added cards so they get Save buttons too.
const eventCardObserver = new MutationObserver(addSaveButtons);

eventCardObserver.observe(widgetContainer, {
  childList: true,
  subtree: true
});

// Also handle any cards that have already loaded.
addSaveButtons();