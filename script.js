
const questions = [
    {
        question: "What is the capital of India?",
        options: ["Mumbai", "New Delhi", "Chennai", "Kolkata"],
        answer: "B"
    },
    {
        question: "What is 5 × 4?",
        options: ["15", "25", "20", "10"],
        answer: "C"
    },
    {
        question: "Which language is used to develop Android apps?",
        options: ["Java", "HTML", "CSS", "SQL"],
        answer: "A"
    },
    {
        question: "What does HTML stand for?",
        options: [
            "High Text Machine Language",
            "Hyper Tool Markup Language",
            "Home Text Markup Language",
            "HyperText Markup Language"
        ],
        answer: "D"
    },
    {
        question: "What is 2 + 3?",
        options: ["4", "5", "6", "7"],
        answer: "B"
    },
    {
        question: "Which company developed Java?",
        options: ["Microsoft", "Sun Microsystems", "Google", "Apple"],
        answer: "B"
    },
    {
        question: "Which symbol is used to end a Java statement?",
        options: [".", ":", ";", ","],
        answer: "C"
    },
    {
        question: "Which keyword is used to create a class in Java?",
        options: ["class", "create", "newclass", "define"],
        answer: "A"
    },
    {
        question: "Which of these is a Java loop?",
        options: ["repeat", "foreach", "loop", "for"],
        answer: "D"
    },
    {
        question: "Which method is the entry point of a Java program?",
        options: ["start()", "main()", "run()", "execute()"],
        answer: "B"
    }
];

let currentQuestion = 0;

// Store answers for all questions
let userAnswers = new Array(questions.length).fill("");

// Store questions marked for later
let markedQuestions = new Set();

let studentName = "";
let timeLeft = 60;
let timerInterval;
let isSubmitting = false;


// Display the current question

function displayQuestion() {

    const q = questions[currentQuestion];

    document.getElementById("question").innerText =
        (currentQuestion + 1) + ". " + q.question;

    const optionsDiv = document.getElementById("options");

    optionsDiv.innerHTML = "";

    q.options.forEach((option, index) => {

        const label = document.createElement("label");

        label.className = "option";

        const radio = document.createElement("input");

        radio.type = "radio";
        radio.name = "answer";
        radio.value = String.fromCharCode(65 + index);

        // Restore previously selected answer
        radio.checked = userAnswers[currentQuestion] === radio.value;

        // Save answer immediately
        radio.addEventListener("change", function() {

            userAnswers[currentQuestion] = this.value;

            updateQuestionNavigation();

        });

        label.appendChild(radio);

        label.appendChild(
            document.createTextNode(" " + option)
        );

        optionsDiv.appendChild(label);

    });

    document.getElementById("prevBtn").disabled =
        currentQuestion === 0;

    document.getElementById("nextBtn").innerText =
        currentQuestion === questions.length - 1
        ? "Submit Quiz"
        : "Next Question";

    document.getElementById("markLaterBtn").innerText =
        markedQuestions.has(currentQuestion)
        ? "Unmark for Later"
        : "Mark for Later";

    updateQuestionNavigation();

}


// Create question number buttons

function updateQuestionNavigation() {

    const nav = document.getElementById("questionNav");

    nav.innerHTML = "";

    questions.forEach((q, index) => {

        const button = document.createElement("button");

        button.innerText = index + 1;

        button.className = "question-number";

        if (userAnswers[index] !== "") {
            button.classList.add("answered");
        }

        if (markedQuestions.has(index)) {
            button.classList.add("marked");
        }

        if (index === currentQuestion) {
            button.classList.add("current");
        }

        button.addEventListener("click", function() {

            currentQuestion = index;

            displayQuestion();

        });

        nav.appendChild(button);

    });

}


// Previous Question

document.getElementById("prevBtn").addEventListener(
    "click", function() {

        if (currentQuestion > 0) {

            currentQuestion--;

            displayQuestion();

        }

    }
);


// Next Question / Submit Quiz

document.getElementById("nextBtn").addEventListener(
    "click", async function() {

        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

            displayQuestion();

        } else {

            const unanswered = userAnswers.filter(
                answer => answer === ""
            ).length;

            if (unanswered > 0) {

                const confirmSubmit = confirm(
                    "You have " + unanswered +
                    " unanswered question(s). Do you want to submit?"
                );

                if (!confirmSubmit) {
                    return;
                }

            }

            await submitQuiz();

        }

    }
);


// Mark Question for Later

document.getElementById("markLaterBtn").addEventListener(
    "click", function() {

        if (markedQuestions.has(currentQuestion)) {

            markedQuestions.delete(currentQuestion);

        } else {

            markedQuestions.add(currentQuestion);

        }

        // Move to next question if available
        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

        }

        displayQuestion();

    }
);


// Submit Quiz

async function submitQuiz() {

    if (isSubmitting) return;

    isSubmitting = true;

    document.getElementById("nextBtn").disabled = true;

    try {

        const response = await fetch("/submit", {

            method: "POST",

            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },

            body: "answers=" +
                encodeURIComponent(userAnswers.join(","))

        });

        if (!response.ok) {

            throw new Error("Unable to calculate score");

        }

        const result = await response.json();

        clearInterval(timerInterval);

        document.getElementById("quiz").style.display = "none";

        document.getElementById("result").style.display = "block";

        document.getElementById("score").innerText =
            studentName + ", Your Score: " +
            result.score + " / " + result.total;

        const review = document.getElementById("review");

        review.innerHTML = "<h3>Answer Review</h3>";

        questions.forEach((q, index) => {

            const correct = result.details[index];

            const chosen = userAnswers[index];

            const yourAnswer = chosen
                ? q.options[chosen.charCodeAt(0) - 65]
                : "Not answered";

            const correctAnswer =
                q.options[q.answer.charCodeAt(0) - 65];

            const item = document.createElement("p");

            item.innerText =
                (index + 1) + ". " + q.question +
                " | Your answer: " + yourAnswer +
                " | Correct answer: " + correctAnswer +
                " | " + (correct ? "Correct" : "Incorrect");

            item.style.color = correct ? "green" : "red";

            review.appendChild(item);

        });

    } catch (error) {

        isSubmitting = false;

        document.getElementById("nextBtn").disabled = false;

        alert("Error submitting quiz. Please try again.");

        console.error(error);

    }

}


// Timer Function

function startTimer() {

    document.getElementById("timer").innerText =
        "Time Left: " + timeLeft + " seconds";

    timerInterval = setInterval(async function() {

        timeLeft--;

        document.getElementById("timer").innerText =
            "Time Left: " + timeLeft + " seconds";

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            alert("Time is up! Your quiz will be submitted.");

            await submitQuiz();

        }

    }, 1000);

}


// Start Quiz

document.getElementById("startBtn").addEventListener(
    "click", function() {

        studentName =
            document.getElementById("studentName").value.trim();

        if (studentName === "") {

            alert("Please enter your name!");

            return;

        }

        document.getElementById("start-screen").style.display = "none";

        document.getElementById("quiz").style.display = "block";

        displayQuestion();

        startTimer();

    }
);
