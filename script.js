const TOTAL_ROUNDS = 5;
const CORRECT_DISTANCE = 90;
//locs
const locations = [
  {
    name: "Oviatt Library",
    clue: "Find the place with all the books.",
    lat: 34.239899672204544,
    lng: -118.5293483713853
  },
  {
    name: "Student Union",
    clue: "Find the USU!",
    lat: 34.23993625010547,
    lng: -118.52679722586323
  },
  {
    name: "Campus store",
    clue: "Find the place where you buy all your merch.",
    lat: 34.23731226314967,
    lng: -118.52815306746076
  },
  {
    name: "Baseball field",
    clue: "Play Ball!",
    lat: 34.245020910722076,
    lng: -118.52662740421053
  },
  {
    name: "JD Hall",
    clue: "Find Computer science students building of doom and despair.",
    lat: 34.24155000206935,
    lng: -118.52879550126002
  }
];

//vars
let map;
let currentRound = 0;
let score = 0;
let startTime = 0;
let timerId;
let roundFinished = false;
let guessMarker;
let correctCircle;

const page = {};

//map tweaks: REQUIREMENT
const cleanMapStyle = [
  {
    featureType: "all",
    elementType: "labels",
    stylers: [{ visibility: "off" }]
  }
];

//make map
function initMap() {
  savePageElements();

  map = new google.maps.Map(document.getElementById("map"), {
    center: {
      lat: 34.2406,
      lng: -118.5300
    },

    zoom: 16,
    minZoom: 16,
    maxZoom: 16,

    mapTypeId: "satellite",
//    styles: cleanMapStyle,

    draggable: false,
    gestureHandling: "none",
    scrollwheel: false,

// REQUIREMENT: disable zoom and map controls
    disableDoubleClickZoom: true,

    disableDefaultUI: true,
    clickableIcons: false
  });
//REQUIREMENT: changing the double click to choose
  map.addListener("dblclick", handleDoubleClick);

  page.loadingMessage.classList.add("hidden");

  startGame();
}

// set page elements
function savePageElements() {
  page.roundText = document.getElementById("roundText");
  page.scoreText = document.getElementById("scoreText");
  page.timerText = document.getElementById("timerText");
  page.messageBox = document.getElementById("messageBox");
  page.messageTitle = document.getElementById("messageTitle");
  page.messageText = document.getElementById("messageText");
  page.bestScoreText = document.getElementById("bestScoreText");
  page.bestTimeText = document.getElementById("bestTimeText");
  page.loadingMessage = document.getElementById("loadingMessage");

  document
    .getElementById("restartButton")
    .addEventListener("click", startGame);

  loadBestScore();
}

//start func
function startGame() {
  currentRound = 0;
  score = 0;
  roundFinished = false;
  startTime = Date.now();

  clearOverlays();
  clearInterval(timerId);

  timerId = setInterval(updateTimer, 1000);

  updateTimer();
  updateStats();
  showRoundMessage();
}

//cluefunction showRoundMessage() {
function showRoundMessage() {
  roundFinished = false;

  setMessage(
    "Find the location",
    locations[currentRound].clue,
    "ready"
  );
}

//dbl click
function handleDoubleClick(event) {
  if (roundFinished || currentRound >= TOTAL_ROUNDS) {
    return;
  }

  roundFinished = true;

  const guessPosition = event.latLng;
  const answer = locations[currentRound];

  const answerPosition = new google.maps.LatLng(
    answer.lat,
    answer.lng
  );

  const distance =
    google.maps.geometry.spherical.computeDistanceBetween(
      guessPosition,
      answerPosition
    );

  const correct = distance <= CORRECT_DISTANCE;

  if (correct) {
    score++;
  }

  showAnswer(guessPosition, answerPosition, correct);

  if (correct) {
    setMessage(
      "Correct",
      "Your guess was close enough.",
      "correct"
    );
  } else {
    setMessage(
      "Incorrect",
      "The correct area is shown on the map.",
      "incorrect"
    );
  }

  updateStats();

  setTimeout(goToNextRound, 1800);
}

//answer
function showAnswer(
  guessPosition,
  answerPosition,
  correct
) {
  const color = correct ? "#45a36b" : "#d05b5b";

  guessMarker = new google.maps.Marker({
    map: map,
    position: guessPosition,
    title: "Your guess",

    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 7,
      fillColor: "#2674d9",
      fillOpacity: 1,
      strokeColor: "#ffffff",
      strokeWeight: 2
    }
  });

  correctCircle = new google.maps.Circle({
    map: map,
    center: answerPosition,
    radius: CORRECT_DISTANCE,
    fillColor: color,
    fillOpacity: 0.35,
    strokeColor: color,
    strokeWeight: 2
  });
}

//round
function clearOverlays() {
  if (guessMarker) {
    guessMarker.setMap(null);
    guessMarker = null;
  }

  if (correctCircle) {
    correctCircle.setMap(null);
    correctCircle = null;
  }
}

function goToNextRound() {
  clearOverlays();

  currentRound++;

  if (currentRound === TOTAL_ROUNDS) {
    finishGame();
  } else {
    updateStats();
    showRoundMessage();
  }
}


function finishGame() {
  clearInterval(timerId);
  roundFinished = true;

  const finalTime = getTimeInSeconds();

  saveBestScore(finalTime);

  setMessage(
    "Game complete",
    `You scored ${score} out of ${TOTAL_ROUNDS} in ${formatTime(finalTime)}.`,
    score >= 4 ? "correct" : "incorrect"
  );

  updateStats();
}

//score & tmr
function updateStats() {
  const displayRound = Math.min(
    currentRound + 1,
    TOTAL_ROUNDS
  );

  page.roundText.textContent =
    `${displayRound} / ${TOTAL_ROUNDS}`;

  page.scoreText.textContent = score;
}

function updateTimer() {
  page.timerText.textContent =
    formatTime(getTimeInSeconds());
}

function getTimeInSeconds() {
  return Math.floor(
    (Date.now() - startTime) / 1000
  );
}

function formatTime(seconds) {
  const minutes = String(
    Math.floor(seconds / 60)
  ).padStart(2, "0");

  const remainingSeconds = String(
    seconds % 60
  ).padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

// scoreeeeeeeboardddddd
function setMessage(title, text, state) {
  page.messageTitle.textContent = title;
  page.messageText.textContent = text;
  page.messageBox.className =
    `message-box ${state}`;
}

function saveBestScore(time) {
  const oldScore = JSON.parse(
    localStorage.getItem("csunBestScore")
  );

  const isBetter =
    !oldScore ||
    score > oldScore.score ||
    (
      score === oldScore.score &&
      time < oldScore.time
    );

  if (isBetter) {
    localStorage.setItem(
      "csunBestScore",
      JSON.stringify({
        score: score,
        time: time
      })
    );

    loadBestScore();
  }
}

function loadBestScore() {
  const bestScore = JSON.parse(
    localStorage.getItem("csunBestScore")
  );

  if (bestScore) {
    page.bestScoreText.textContent =
      `${bestScore.score} / ${TOTAL_ROUNDS}`;

    page.bestTimeText.textContent =
      `Best time: ${formatTime(bestScore.time)}`;
  }
}

window.gm_authFailure = function () {
  const loadingMessage =
    document.getElementById("loadingMessage");

  loadingMessage.textContent =
    "Map failed to load. Check the Google Maps API key.";
};