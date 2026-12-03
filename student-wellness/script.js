// Find the meal form in index.html.
const mealForm = document.querySelector('#meal-form');

// Find the text that displays the meal count, like "0/3".
const mealCount = document.querySelector('#meal-count');

// Listen for someone checking or unchecking a meal.
mealForm.addEventListener('change', function () {
  // Find all the checked boxes inside the meal form.
  const checkedMeals = mealForm.querySelectorAll('input:checked');

  // Count them and update the text on the homepage.
  mealCount.textContent = checkedMeals.length + '/3';
});

// Find the HTML element with id="today" and store it as dateDisplay.
// The # tells querySelector to search for an ID.
const dateDisplay = document.querySelector('#today');
// Get the current date and time from the computer.
// Store that value as currentDate.
const currentDate = new Date();

// Convert currentDate into readable text, like "Fri Nov 13 2026".
// Put that text inside the HTML element we found earlier.
dateDisplay.textContent = currentDate.toDateString();

// Find the reset button using its ID.
const resetButton = document.querySelector('#reset-meals');

// Run the instructions inside this function when the button is clicked.
resetButton.addEventListener('click', function () {
  // Find the meal form and reset its inputs to their starting values.
  // Since our checkboxes started unchecked, they become unchecked again.
  mealForm.reset();

  // Change the displayed meal count back to zero.
  mealCount.textContent = '0/3';
});