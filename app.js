import {
  initializeQuizzesLocalStorage,
  loadQuizzesFromLocalStorage,
} from "./quizStorage.js";

//--------------------------
//======HTML ELEMENT=======+
//---------------------------

//ALLA Views
const views = document.querySelectorAll("main section");

//TopBar
const backButton = document.querySelector("#backButton");

// StartView
const startPlayButton = document.querySelector("#startPlayButton");

//SelectQuizView
const quizList = document.querySelector("#quizList");

//PlayView
const quizTitle = document.querySelector("#quizTitle");
const theQuestion = document.querySelector("#theQuestion");
const answers = document.querySelector("#answers");
const answerFeedback = document.querySelector("#answerFeedback");
const nextQuestionButton = document.querySelector("#nextQuestionButton");

//ResultView
const resultSummary = document.querySelector("#resultSummary");
const playAgainButton = document.querySelector("#playAgainButton");
const backToStartButton = document.querySelector("#backToStartButton");

let allQuizzes = [];
let choosenQuizId = null;

let currentQuestion = 0;
let selectedAnswer = null;
let score = 0;

let isAnswered = false;

//--------------------------
//======FUNKTIONER =========+
//---------------------------

function showView(viewId) {
  //Göm alla views
  views.forEach((view) => view.classList.remove("activeView"));

  //Hitta sedan sidan med rätt id och lägg på klassen activeView (en sida visas)
  document.getElementById(viewId).classList.add("activeView");

  if (viewId === "startView") {
    backButton.style.visibility = "hidden";
  } else {
    backButton.style.visibility = "visible";
  }
}

function initApp() {
  showView("startView");
  loadAllQuizzes();
}

//== SELECT VIEW ==
async function loadAllQuizzes() {
  //Försöker hämta quiz som är sparade i LS
  const stored = loadQuizzesFromLocalStorage();

  if (stored !== null) {
    allQuizzes = stored;
  } else {
    const response = await fetch("quizzes.json");
    const quizzesFromJson = await response.json();

    initializeQuizzesLocalStorage(quizzesFromJson);
    allQuizzes = quizzesFromJson;
  }

  showQuizList();
}

function showQuizList() {
  quizList.innerHTML = "";

  allQuizzes.forEach((quiz) => {
    const button = document.createElement("button");
    button.textContent = quiz.Title;

    button.addEventListener("click", () => {
      choosenQuizId = quiz.id;

      currentQuestion = 0;
      score = 0;
      selectedAnswer = null;
      isAnswered = false;

      quizTitle.innerText = quiz.Title;

      showView("playView");
      showQuiz();
    });
    quizList.appendChild(button);
  });
}

//==PLAY VIEW ==
function showQuiz() {
  nextQuestionButton.disabled = true;

  const choosenQuiz = allQuizzes.find((quiz) => quiz.id == choosenQuizId);

  if (!choosenQuiz) return;

  const question = choosenQuiz.Questions[currentQuestion];
  theQuestion.innerText = question.Statement;

  answers.innerHTML = "";
  answerFeedback.innerHTML = "";
  isAnswered = false;

  question.Answers.forEach((answerText, index) => {
    const button = document.createElement("button");
    button.innerText = answerText;
    button.dataset.index = index;

    button.addEventListener("click", () => {
      if (isAnswered) return;

      isAnswered = true;
      selectedAnswer = index;

      const allButtons = answers.querySelectorAll("button");

      allButtons.forEach((button, buttonIndex) => {
        if (buttonIndex === question.CorrectAnswer) {
          button.classList.add("answerCorrect");
        }

        if (
          buttonIndex === selectedAnswer &&
          buttonIndex !== question.CorrectAnswer
        ) {
          button.classList.add("answerWrong");
        }

        button.disabled = true;
      });

      if (selectedAnswer === question.CorrectAnswer) score++;

      nextQuestionButton.disabled = false;
    });
    answers.appendChild(button);
  });
}

//----------------------
//=======EVENTS==========
//----------------------

document.addEventListener("DOMContentLoaded", initApp);

backButton.addEventListener("click", () => {
  showView("startView");
});

startPlayButton.addEventListener("click", () => {
  showView("selectQuizView");
});

nextQuestionButton.addEventListener("click", () => {
  currentQuestion++;

  const choosenQuiz = allQuizzes.find((quiz) => quiz.id == choosenQuizId);
  if (!choosenQuiz) return;

  if (currentQuestion < choosenQuiz.Questions.length) {
    showQuiz();
  } else {
    showView("resultView");
    resultSummary.innerText = `${score} / ${choosenQuiz.Questions.length}`;
  }
});

playAgainButton.addEventListener("click", () => {
  currentQuestion = 0;
  score = 0;
  selectedAnswer = null;
  isAnswered = false;

  showView("playView");
  showQuiz();
});

backToStartButton.addEventListener("click", () => {
  showView("startView");
});
