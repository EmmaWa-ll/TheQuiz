//------------------------
//====LOCAL STORAGE ======
//-----------------------

const saveQuizzesToLocalStorage = (quizzes) => {
  localStorage.setItem("quizzes", JSON.stringify(quizzes));
};

const initializeQuizzesLocalStorage = (quizzes) => {
  const savedQuizzes = localStorage.getItem("quizzes");

  if (savedQuizzes === null) {
    saveQuizzesToLocalStorage(quizzes);
  }
};

const loadQuizzesFromLocalStorage = () => {
  const savedQuizzes = localStorage.getItem("quizzes");
  if (savedQuizzes === null) return null;

  try {
    return JSON.parse(savedQuizzes);
  } catch {
    return null;
  }
};

export { initializeQuizzesLocalStorage, loadQuizzesFromLocalStorage };
