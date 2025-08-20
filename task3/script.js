// ====== CONFIGURABLE TIMER (seconds per question) ======
const TIME_PER_QUESTION = 15;

// ====== QUIZ QUESTIONS ======
const quizData = [
  {
    type: "single",
    question: "What is the capital of France?",
    options: ["Berlin", "Madrid", "Paris", "Lisbon"],
    answer: "Paris"
  },
  {
    type: "single",
    question: "Which HTML tag is used to create a hyperlink?",
    options: ["&lt;img&gt;", "&lt;a&gt;", "&lt;link&gt;", "&lt;href&gt;"],
    answer: "&lt;a&gt;"
  },
  {
    type: "multi",
    question: "Which of the following are programming languages?",
    options: ["Python", "HTML", "C++", "CSS"],
    answer: ["Python", "C++"]
  },
  {
    type: "fill",
    question: "Fill in the blank: The largest planet in our solar system is ____.",
    answer: "Jupiter"
  },
  {
    type: "single",
    question: "Which number is a prime?",
    options: ["4", "9", "11", "15"],
    answer: "11"
  },
  {
    type: "multi",
    question: "Select all fruits:",
    options: ["Carrot", "Apple", "Banana", "Potato"],
    answer: ["Apple", "Banana"]
  },
  {
    type: "fill",
    question: "Fill in the blank: The chemical symbol for water is ____.",
    answer: "H2O"
  },
  {
    type: "single",
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["William Shakespeare", "Mark Twain", "Charles Dickens", "Jane Austen"],
    answer: "William Shakespeare"
  },
  {
    type: "multi",
    question: "Which of these are web browsers?",
    options: ["Chrome", "Firefox", "Photoshop", "Safari"],
    answer: ["Chrome", "Firefox", "Safari"]
  },
  {
    type: "fill",
    question: "Fill in the blank: The process by which plants make food using sunlight is called ____.",
    answer: "Photosynthesis"
  }
];

// ====== STATE ======
let currentQuestion = 0;
let score = 0;
let remaining = TIME_PER_QUESTION;
let timerId = null;

// ====== DOM ======
const quizContainer = document.getElementById("quiz");
const nextBtn = document.getElementById("nextBtn");
const scoreText = document.getElementById("score");
const timerEl = document.getElementById("timer");
const qNoEl = document.getElementById("qNo");
const barFill = document.getElementById("barFill");

// ====== HELPERS ======
const arraysEqualAsSets = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  for (const x of b) if (!setA.has(x)) return false;
  return true;
};

function startTimer() {
  clearInterval(timerId);
  remaining = TIME_PER_QUESTION;
  updateTimerUI();

  timerId = setInterval(() => {
    remaining -= 1;
    updateTimerUI();
    if (remaining <= 0) {
      clearInterval(timerId);
      autoSubmitAndNext();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
}

function updateTimerUI() {
  timerEl.textContent = remaining;
  const pct = Math.max(0, Math.min(100, (remaining / TIME_PER_QUESTION) * 100));
  barFill.style.width = pct + "%";
}

// ====== RENDERING ======
function loadQuestion() {
  if (currentQuestion >= quizData.length) {
    endQuiz();
    return;
  }

  scoreText.textContent = "";
  const q = quizData[currentQuestion];

  qNoEl.textContent = `Q ${currentQuestion + 1}/${quizData.length}`;
  quizContainer.innerHTML = "";

  const questionEl = document.createElement("h3");
  questionEl.textContent = q.question;
  quizContainer.appendChild(questionEl);

  if (q.type === "single") {
    q.options.forEach(option => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="radio" name="answer" value="${option}"> ${option}`;
      quizContainer.appendChild(label);
    });
  }

  if (q.type === "multi") {
    q.options.forEach(option => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="checkbox" name="answer" value="${option}"> ${option}`;
      quizContainer.appendChild(label);
    });
  }

  if (q.type === "fill") {
    const input = document.createElement("input");
    input.type = "text";
    input.id = "fillAnswer";
    input.placeholder = "Type your answer...";
    quizContainer.appendChild(input);
  }

  nextBtn.textContent = currentQuestion === quizData.length - 1 ? "Finish" : "Next";
  nextBtn.disabled = false;
  startTimer();
}

function collectUserAnswer() {
  const q = quizData[currentQuestion];

  if (q.type === "single") {
    const selected = document.querySelector("input[name='answer']:checked");
    return selected ? selected.value : null;
  }

  if (q.type === "multi") {
    const selected = document.querySelectorAll("input[name='answer']:checked");
    return Array.from(selected).map(i => i.value);
  }

  if (q.type === "fill") {
    const input = document.getElementById("fillAnswer");
    return input ? input.value.trim() : "";
  }

  return null;
}

function gradeCurrent() {
  const q = quizData[currentQuestion];
  const userAnswer = collectUserAnswer();

  if (q.type === "multi") {
    if (userAnswer && userAnswer.length > 0 && arraysEqualAsSets(userAnswer, q.answer)) {
      score++;
    }
  } else if (typeof q.answer === "string") {
    if (userAnswer && userAnswer.toString().toLowerCase() === q.answer.toLowerCase()) {
      score++;
    }
  }
}

function goNext() {
  stopTimer();
  gradeCurrent();
  currentQuestion++;
  loadQuestion();
}

function autoSubmitAndNext() {
  gradeCurrent();
  currentQuestion++;
  loadQuestion();
}

function endQuiz() {
  stopTimer();
  quizContainer.innerHTML = "<h2>Quiz Completed!</h2>";
  scoreText.textContent = `Your Score: ${score} / ${quizData.length}`;
  nextBtn.textContent = "Play Again";
  nextBtn.disabled = false;
  nextBtn.onclick = restart;
}

nextBtn.addEventListener("click", goNext);

function restart() {
  currentQuestion = 0;
  score = 0;
  loadQuestion();
  nextBtn.onclick = goNext;
}

loadQuestion();
