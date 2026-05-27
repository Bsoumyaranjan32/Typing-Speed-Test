// ====== CONSTANTS AND DOM ELEMENTS ====== //
// API Endpoint for fetching random quotes
const RANDOM_QUOTE_URL = 'https://api.quotable.io/random';

// Selecting necessary DOM elements for interaction and updates
const displayElement = document.getElementById('quote-display');
const inputElement = document.getElementById('quote-input');
const timerElement = document.getElementById('timer');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const resetBtn = document.getElementById('reset-btn');
const typingArea = document.getElementById('typing-area');

// ====== GLOBAL VARIABLES ====== //
let timer = 60; // Total time in seconds
let interval = null; // Timer interval reference
let isRunning = false; // Tracks if the test has started
let totalTypedChars = 0; // Total characters typed overall across multiple quotes
let totalCorrectTypedChars = 0; // Total correctly typed characters overall

// ====== FETCH & RENDER QUOTE ====== //
// Fetches a random quote from the API, formats it, and displays it character by character
async function renderNewQuote() {
    try {
        // Show loading state while fetching
        displayElement.innerHTML = '<span class="loading">Loading next quote...</span>';
        
        // Fetch quote from API
        const response = await fetch(RANDOM_QUOTE_URL);
        const data = await response.json();
        const quote = data.content;

        // Clear display and render each character as an individual span element
        displayElement.innerHTML = '';
        quote.split('').forEach(char => {
            const span = document.createElement('span');
            span.innerText = char;
            displayElement.appendChild(span);
        });
        
        // Add the 'active' class (cursor) to the first character to indicate start
        if (displayElement.firstChild) {
            displayElement.firstChild.classList.add('active');
        }
        
        // Clear hidden input for fresh typing
        inputElement.value = '';
    } catch (e) {
        // Fallback execution if the API request fails
        console.error("Failed to fetch quote", e);
        
        // Use local fallback text (shortened to ~4-5 lines)
        const fallbackText = "Typing is an essential skill in the modern digital age, acting as a bridge between your thoughts and the screen. The faster and more accurately you can type, the more effortlessly your ideas can flow into reality. Practice and patience are the key ingredients to improving your words per minute and overall accuracy.";
        
        displayElement.innerHTML = '';
        fallbackText.split('').forEach(char => {
            const span = document.createElement('span');
            span.innerText = char;
            displayElement.appendChild(span);
        });
        
        if (displayElement.firstChild) {
            displayElement.firstChild.classList.add('active');
        }
        
        inputElement.value = '';
    }
}

// ====== TIMER LOGIC ====== //
// Starts the countdown timer
function startTimer() {
    interval = setInterval(() => {
        if (timer > 0) {
            timer--;
            timerElement.innerText = timer;
            calculateWPM(); // Calculate Words Per Minute on every tick
        } else {
            stopTest(); // End test when time runs out
        }
    }, 1000); // 1000ms = 1 second
}

// Stops the test, disables input, and removes the cursor
function stopTest() {
    clearInterval(interval);
    inputElement.disabled = true; // Prevent further typing
    displayElement.querySelectorAll('span').forEach(span => span.classList.remove('active'));
}

// ====== WPM (WORDS PER MINUTE) CALCULATION ====== //
// Formula: (Total correct characters / 5) / (Time elapsed in minutes)
function calculateWPM() {
    const timeElapsed = 60 - timer; // Time passed in seconds
    if (timeElapsed === 0) return;
    
    // Count correctly typed characters in the CURRENT quote
    let currentCorrectChars = 0;
    displayElement.querySelectorAll('span').forEach(span => {
        if (span.classList.contains('correct')) {
            currentCorrectChars++;
        }
    });
    
    // Calculate final WPM value combining past completed quotes and the current one
    const wpm = Math.round(((totalCorrectTypedChars + currentCorrectChars) / 5) / (timeElapsed / 60));
    wpmElement.innerText = isFinite(wpm) ? wpm : 0;
}

// ====== ACCURACY CALCULATION ====== //
// Formula: (Correctly typed chars / Total typed chars) * 100
function updateAccuracy() {
    let currentTyped = inputElement.value.length;
    let currentCorrect = 0;
    
    const arrayQuote = displayElement.querySelectorAll('span');
    const arrayValue = inputElement.value.split('');

    // Count correct keystrokes for the current quote
    arrayValue.forEach((char, index) => {
        if (index < arrayQuote.length && char === arrayQuote[index].innerText) {
            currentCorrect++;
        }
    });

    const overallTyped = totalTypedChars + currentTyped;
    const overallCorrect = totalCorrectTypedChars + currentCorrect;

    // Prevent division by zero if nothing is typed yet
    if (overallTyped === 0) {
        accuracyElement.innerText = '100';
        return;
    }

    // Calculate percentage and update DOM
    const accuracy = Math.round((overallCorrect / overallTyped) * 100);
    accuracyElement.innerText = accuracy;
}

// ====== MAIN TYPING LOGIC (INPUT EVENT) ====== //
inputElement.addEventListener('input', () => {
    // Start timer on the very first keystroke
    if (!isRunning) {
        startTimer();
        isRunning = true;
    }

    const arrayQuote = displayElement.querySelectorAll('span');
    const arrayValue = inputElement.value.split('');
    let allCorrect = true; // Flag to track if the whole quote is typed correctly

    // Remove active class from all characters to reset cursor
    arrayQuote.forEach(span => span.classList.remove('active'));

    // Compare each typed character with the generated quote characters
    arrayQuote.forEach((span, index) => {
        const char = arrayValue[index];
        
        if (char == null) {
            // User hasn't typed this character yet
            span.classList.remove('correct', 'incorrect');
            allCorrect = false;
        } else if (char === span.innerText) {
            // User typed the correct character
            span.classList.add('correct');
            span.classList.remove('incorrect');
        } else {
            // User typed the wrong character
            span.classList.add('incorrect');
            span.classList.remove('correct');
            allCorrect = false;
        }
    });

    // Move the 'active' cursor to the current character being typed
    const activeIndex = arrayValue.length;
    if (activeIndex < arrayQuote.length) {
        arrayQuote[activeIndex].classList.add('active');
    }

    // Update accuracy with every keystroke
    updateAccuracy();

    // If the entire quote is typed correctly, fetch the next one to keep the user typing
    if (allCorrect && arrayValue.length === arrayQuote.length && arrayQuote.length > 0) {
        // Add current quote's counts to global counters for continuous calculation
        totalCorrectTypedChars += arrayValue.length;
        totalTypedChars += arrayValue.length;
        
        // Load the next quote
        renderNewQuote();
    }
});

// ====== EVENT LISTENERS ====== //
// Auto-focus the hidden textarea whenever the visually styled typing area is clicked
typingArea.addEventListener('click', () => {
    inputElement.focus();
});

// Reload the page when the restart button is clicked
resetBtn.addEventListener('click', () => {
    location.reload();
});

// ====== INITIALIZATION ====== //
// Fetch the first quote when the script loads
renderNewQuote();