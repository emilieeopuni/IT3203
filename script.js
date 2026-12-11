 const form = document.getElementById("dns-quiz");
            const timer = document.getElementById("quiz-timer");
            const results = document.getElementById("quiz-results");
            const summary = document.getElementById("quiz-summary");
            const questionResults = document.getElementById("question-results");
            const retake = document.getElementById("retake-quiz");

            const timeLimit = 10 * 60;
            const passingScore = 7;

            // Each entry matches the values in the form and gives a readable answer.
            const answerKey = [
                { values: ["domain name system"], answer: "Domain Name System" },
                { values: ["a"], answer: "A" },
                { values: ["a", "aaaa"], answer: "A and AAAA" },
                { values: ["nslookup"], answer: "nslookup" },
                { values: ["ip"], answer: "An IP address" },
                { values: ["resolver"], answer: "Recursive resolver" },
                { values: ["tld"], answer: "The .com TLD name servers" },
                { values: ["authoritative"], answer: "Authoritative name server" },
                { values: ["cache"], answer: "How long the record can be cached" },
                {
                    values: ["root", "tld", "authoritative"],
                    answer: "Root, .com TLD, and authoritative name servers"
                }
            ];

            let deadline;
            let timerId;
            let submitted;

            function formatTime(seconds) {
                const minutes = Math.floor(seconds / 60);
                const remainder = String(seconds % 60).padStart(2, "0");
                return `${minutes}:${remainder}`;
            }

            function finishQuiz() {
                if (submitted) return;

                submitted = true;
                clearInterval(timerId);

                const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
                timer.textContent = formatTime(remaining);

                // Read answers before disabling the form controls.
                const responses = new FormData(form);
                let score = 0;

                answerKey.forEach((question, index) => {
                    const answers = responses.getAll(`q${index + 1}`).map(value =>
                        value.trim().toLowerCase().replace(/\s+/g, " ")
                    );

                    // Accept either the command name or the full example command.
                    if (index === 3 && answers[0] === "nslookup youtube.com") {
                        answers[0] = "nslookup";
                    }

                    // Checkbox questions require every correct choice and no extra choices.
                    const correct = answers.length === question.values.length &&
                        question.values.every(value => answers.includes(value));
                    const points = correct ? 1 : 0;
                    score += points;

                    const item = document.createElement("li");
                    item.textContent = `${correct ? "Correct" : "Incorrect"} (${points}/1). Answer: ${question.answer}`;
                    item.className = correct ? "quiz-correct" : "quiz-incorrect";
                    questionResults.appendChild(item);
                });

                for (const control of form.elements) {
                    control.disabled = true;
                }

                const outcome = score >= passingScore ? "Pass" : "Fail";
                const timeSpent = formatTime(timeLimit - remaining);
                const timeUp = remaining === 0 ? "Time is up. " : "";
                summary.textContent = `${timeUp}${outcome} | Score: ${score}/10 | Time spent: ${timeSpent}`;
                results.hidden = false;
            }

            function updateTimer() {
                const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
                timer.textContent = formatTime(remaining);
                if (remaining === 0) finishQuiz();
            }

            function startQuiz() {
                form.reset();
                for (const control of form.elements) {
                    control.disabled = false;
                }
                results.hidden = true;
                summary.textContent = "";
                questionResults.replaceChildren();
                submitted = false;

                // Use a deadline so the timer stays accurate if the tab is inactive.
                deadline = Date.now() + timeLimit * 1000;
                updateTimer();
                timerId = setInterval(updateTimer, 250);
            }

            form.addEventListener("submit", event => {
                event.preventDefault();
                finishQuiz();
            });

            retake.addEventListener("click", () => {
                startQuiz();
                document.getElementById("q1").focus();
            });

            startQuiz();
