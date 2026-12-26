import { useEffect, useState } from "react";
import { Link } from "react-router";
import Artwork from "../components/Artwork.jsx";
import useTitle from "../hooks/useTitle.js";
import { displayName, getSampleList, padNumber } from "../lib/pokemon.js";

const BEST_KEY = "pokedex.quiz.best";
const ROUNDS = 8;

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const picked = copy[i];
    copy[i] = copy[j];
    copy[j] = picked;
  }
  return copy;
}

function readBestScore() {
  const saved = Number(localStorage.getItem(BEST_KEY));
  return Number.isFinite(saved) ? saved : 0;
}

function buildRounds() {
  const sample = getSampleList();
  const picked = shuffle(sample).slice(0, ROUNDS);

  return picked.map((pokemon) => {
    const wrong = shuffle(sample.filter((p) => p.id !== pokemon.id)).slice(
      0,
      3,
    );
    const choices = shuffle([pokemon, ...wrong]).map((p) => p.name);
    return {
      pokemon,
      choices,
      answer: choices.indexOf(pokemon.name),
    };
  });
}

export default function QuizPage() {
  useTitle("Quiz");
  const [rounds, setRounds] = useState(buildRounds);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [bestScore, setBestScore] = useState(readBestScore);
  const [finished, setFinished] = useState(false);

  const round = rounds[index];
  const answered = selected !== null;

  function choose(choiceIndex) {
    if (answered) return;
    setSelected(choiceIndex);
    if (choiceIndex === round.answer) {
      setScore(score + 1);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
    } else {
      setStreak(0);
    }
  }

  function nextRound() {
    if (!answered) return;
    if (index + 1 < ROUNDS) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      setFinished(true);
      if (score > bestScore) {
        setBestScore(score);
        localStorage.setItem(BEST_KEY, String(score));
      }
    }
  }

  function playAgain() {
    setRounds(buildRounds());
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
  }

  useEffect(() => {
    if (finished) return;

    function onKeyDown(event) {
      if (["1", "2", "3", "4"].includes(event.key)) {
        choose(Number(event.key) - 1);
      } else if (event.key === "Enter") {
        nextRound();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, rounds, index, selected, score, streak, bestStreak, bestScore]);

  if (finished) {
    const accuracy = Math.round((score / ROUNDS) * 100);
    return (
      <div className="container">
        <div className="panel quiz-results">
          <h1>Quiz finished!</h1>
          <p className="quiz-score">
            You got <strong>{score}</strong> out of {ROUNDS} ({accuracy}%)
          </p>
          <dl className="fact-list">
            <div>
              <dt>Best streak this game</dt>
              <dd>{bestStreak}</dd>
            </div>
            <div>
              <dt>Best score ever</dt>
              <dd>
                {bestScore} / {ROUNDS}
              </dd>
            </div>
          </dl>
          <div className="quiz-actions">
            <button type="button" className="btn" onClick={playAgain}>
              Play again
            </button>
            <Link className="btn secondary" to="/">
              Back to field guide
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Who's that Pokémon?</h1>
          <p className="muted">
            Round {index + 1} of {ROUNDS}. Guess from the silhouette.
          </p>
        </div>
        <div className="quiz-stats">
          <span>Score: {score}</span>
          <span>Streak: {streak}</span>
          <span>Best streak: {bestStreak}</span>
        </div>
      </div>

      <div className="panel quiz-panel">
        <div className="quiz-art">
          <Artwork
            src={round.pokemon.image}
            alt={
              answered
                ? displayName(round.pokemon.name) + " sprite"
                : "Pokémon silhouette"
            }
            eager
            className={answered ? "quiz-image" : "quiz-image silhouette"}
          />
        </div>

        <div className="quiz-choices">
          {round.choices.map((name, choiceIndex) => {
            let stateClass = "";
            if (answered) {
              if (choiceIndex === round.answer) stateClass = " correct";
              else if (choiceIndex === selected) stateClass = " wrong";
            }
            return (
              <button
                type="button"
                key={name}
                className={"quiz-choice" + stateClass}
                disabled={answered}
                onClick={() => choose(choiceIndex)}
              >
                <span className="choice-key">{choiceIndex + 1}</span>
                {displayName(name)}
                {answered && choiceIndex === round.answer && (
                  <span className="choice-mark"> ✓ correct</span>
                )}
                {answered &&
                  choiceIndex === selected &&
                  choiceIndex !== round.answer && (
                    <span className="choice-mark"> ✗ your answer</span>
                  )}
              </button>
            );
          })}
        </div>

        <p className="quiz-feedback" aria-live="polite">
          {answered
            ? selected === round.answer
              ? "Correct! It's " + displayName(round.pokemon.name) + "."
              : "Not quite. The answer is " +
                displayName(round.pokemon.name) +
                "."
            : ""}
        </p>

        {answered && (
          <button type="button" className="btn" onClick={nextRound}>
            {index + 1 < ROUNDS ? "Next round (Enter)" : "See results (Enter)"}
          </button>
        )}
      </div>
    </div>
  );
}
