import { useEffect, useMemo, useState } from "react"
import rawQuotes from "@/data/quotes.json"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { shuffle } from "@/lib/utils"

type RawQuote = {
  Quote: string
  Author: string
  Tags?: string[]
  Popularity?: number
  Category?: string
}

type Question = {
  text: string
  realAuthor: string
  shownAuthor: string
  isCredible: boolean // shownAuthor matches realAuthor
}

const FEEDBACK_DELAY = 800 // ms
const TOTAL_QUESTIONS = 5

function Footer() {
  return (
    <footer className="pb-6 text-center text-xs text-muted-foreground space-x-2 relative z-10">
      <a href="https://github.com/Vandanael/credible" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">
        Privacy
      </a>
      <span>·</span>
      <a href="https://github.com/Vandanael/credible" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">
        About
      </a>
      <span>·</span>
      <span>
        Made by{" "}
        <a
          href="https://github.com/Vandanael"
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground transition-colors"
        >
          Vandanael
        </a>
      </span>
    </footer>
  )
}

function StartBackground() {
  return (
    <div className="absolute inset-0 z-0" aria-hidden>
      <div className="animated-gradient absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.35),transparent_65%)]" />
    </div>
  )
}

function buildQuestions(all: RawQuote[], n: number): Question[] {
  const count = Math.min(n, all.length)

  // Pick random unique quote indices
  const indices = shuffle(all.map((_, i) => i)).slice(0, count)

  return indices.map((i) => {
    const base = all[i]
    const makeCredible = Math.random() < 0.5

    if (makeCredible || all.length < 2) {
      return {
        text: base.Quote,
        realAuthor: base.Author,
        shownAuthor: base.Author,
        isCredible: true,
      }
    }

    // pick random author from a different quote
    let j = Math.floor(Math.random() * all.length)
    while (j === i) j = Math.floor(Math.random() * all.length)

    return {
      text: base.Quote,
      realAuthor: base.Author,
      shownAuthor: all[j].Author,
      isCredible: false,
    }
  })
}

function App() {
  const quotes = rawQuotes as unknown as RawQuote[]

  if (quotes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Error: No quotes loaded. Please check the data file.</p>
      </div>
    )
  }

  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<"credible" | "fake" | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [gameId, setGameId] = useState(0)

  // Build questions once per app load
  const questions = useMemo(
    () => buildQuestions(quotes, TOTAL_QUESTIONS),
    [quotes, gameId]
  )

  const q = questions[index]

  const isCorrect =
    choice === null ? null : (choice === "credible") === q.isCredible

  useEffect(() => {
    if (choice === null) return

    const timer = setTimeout(() => {
      const correct = (choice === "credible") === q.isCredible
      if (correct) setScore((s) => s + 1)

      if (index + 1 >= questions.length) {
        setFinished(true)
      } else {
        setIndex((i) => i + 1)
        setChoice(null)
      }
    }, FEEDBACK_DELAY)

    return () => clearTimeout(timer)
  }, [choice, index, questions.length, q.isCredible])

  /* ───────── START ───────── */
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        <StartBackground />

        <div className="flex-1 flex items-center justify-center relative z-10">
          <div className="w-full p-6 text-center space-y-6 hero-enter">
            <div className="space-y-4">
              <h1 className="font-serif tracking-tight text-[clamp(4.5rem,10vw,9rem)] text-foreground">
                Credible
              </h1>
              <p className="text-muted-foreground text-lg">
                Is this quote correctly attributed?
              </p>
            </div>

            <Button size="lg" className="rounded-full px-10" onClick={() => setStarted(true)}>
              Start Challenge
            </Button>
          </div>
        </div>

        <Footer />
      </div>
    )
  }

  /* ───────── END ───────── */
  if (finished) {
    return (
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        <StartBackground />

        <div className="flex-1 flex items-center justify-center relative z-10">
          <div className="w-full max-w-md p-6 text-center space-y-4">
            <h2 className="font-serif text-4xl tracking-tight">Your score</h2>
            <p className="text-3xl font-semibold">
              {score} / {questions.length}
            </p>
            <Button onClick={() => {
              setStarted(false)
              setIndex(0)
              setChoice(null)
              setScore(0)
              setFinished(false)
              setGameId(g => g + 1)
            }}>Play again</Button>
          </div>
        </div>

        <Footer />
      </div>
    )
  }

  /* ───────── GAME ───────── */
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <StartBackground />

      <div className="flex-1 flex items-center justify-center relative z-10">
        <div className="w-full max-w-xl p-6 space-y-8">
          <p className="text-center text-sm text-muted-foreground">
            Question {index + 1} / {questions.length}
          </p>

          <Card>
            <CardContent
              className={`pt-8 space-y-4 transition-opacity duration-200 ${
                choice ? "opacity-80" : "opacity-100"
              }`}
            >
              <p className="font-serif italic text-2xl leading-relaxed text-center">
                “{q.text}”
              </p>

              <p className="text-sm text-muted-foreground text-center">
                — {q.shownAuthor}
              </p>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button
              className="flex-1 transition-opacity"
              disabled={choice !== null}
              onClick={() => setChoice("credible")}
            >
              Credible
            </Button>

            <Button
              className="flex-1 transition-opacity"
              variant="outline"
              disabled={choice !== null}
              onClick={() => setChoice("fake")}
            >
              Nope
            </Button>
          </div>

          {isCorrect !== null && (
            <p
              className={`text-center text-xl font-semibold transition-all duration-200 ${
                isCorrect ? "text-emerald-600" : "text-rose-600"
              } ${choice ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
            >
              {isCorrect ? "Correct" : "Incorrect"}
            </p>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default App
