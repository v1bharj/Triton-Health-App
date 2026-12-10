// Find the list where saved events should appear.
const homeEventsList = document.querySelector('#home-saved-events');

// Read saved events and display them on Home.
function displaySavedEvents() {
  // Clear the display so events aren't added twice when we refresh it.
  homeEventsList.replaceChildren();

  let savedEvents = [];

  try {
    // Read the same storage entry used by our Save buttons.
    const storedText = localStorage.getItem('triton-saved-events');

    // Convert the saved JSON text back into a JavaScript list.
    if (storedText !== null) {
      savedEvents = JSON.parse(storedText);
    }

    // Check that the saved value is actually a list.
    if (!Array.isArray(savedEvents)) {
      throw new Error('Saved events must be a list.');
    }

    // Check the details needed to display each event.
    savedEvents = savedEvents.filter(function (event) {
      return event &&
        typeof event.title === 'string' &&
        typeof event.dateText === 'string' &&
        typeof event.url === 'string';
    });
  } catch (error) {
    // Explain the problem instead of claiming there are no saved events.
    const message = document.createElement('li');
    message.textContent = 'Saved activities could not be loaded.';
    homeEventsList.appendChild(message);

    console.error('Unable to load saved events:', error);
    return;
  }

  // Show a helpful message if the student hasn't saved anything.
  if (savedEvents.length === 0) {
    const message = document.createElement('li');
    message.textContent = 'No saved activities yet. Browse Events to add one.';
    homeEventsList.appendChild(message);
    return;
  }

  // Create one list item for each saved event.
  savedEvents.forEach(function (event) {
    // Only create clickable links to the official UCSD calendar.
    let eventUrl;

    try {
      eventUrl = new URL(event.url);

      if (
        eventUrl.protocol !== 'https:' ||
        eventUrl.hostname !== 'calendar.ucsd.edu'
      ) {
        return;
      }
    } catch {
      return;
    }

    const listItem = document.createElement('li');

    // Create the clickable event title.
    const titleLink = document.createElement('a');
    titleLink.textContent = event.title;
    titleLink.href = eventUrl.href;

    // Create the date text underneath the title.
    const dateText = document.createElement('p');
    dateText.textContent = event.dateText;

    // Put the title and date inside the list item.
    listItem.appendChild(titleLink);
    listItem.appendChild(dateText);

    // Put the completed item on the homepage.
    homeEventsList.appendChild(listItem);
  });
}

// Display saved events when Home first opens.
displaySavedEvents();

// Update Home if another tab saves an event on the same website.
window.addEventListener('storage', function (event) {
  if (event.key === 'triton-saved-events' || event.key === null) {
    displaySavedEvents();
  }
});

// Update when returning with the browser's Back button.
window.addEventListener('pageshow', displaySavedEvents);