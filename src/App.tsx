import { useEffect, useState } from "react"
import quotes from "@/data/quotes.json"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const TOTAL_QUESTIONS = Math.min(5, quotes.length)
const FEEDBACK_DELAY = 800 // ms

function Footer() {
  return (
    <footer className="pb-6 text-center text-xs text-muted-foreground space-x-2">
      <a href="#" className="hover:text-foreground transition-colors">
        Privacy
      </a>
      <span>·</span>
      <a href="#" className="hover:text-foreground transition-colors">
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

function App() {
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<"credible" | "fake" | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const quote = quotes[index]

  const isCorrect =
    choice === null ? null : (choice === "credible") === quote.isReal

  useEffect(() => {
    if (choice === null) return

    if (isCorrect) setScore((s) => s + 1)

    const timer = setTimeout(() => {
      if (index + 1 >= TOTAL_QUESTIONS) {
        setFinished(true)
      } else {
        setIndex((i) => i + 1)
        setChoice(null)
      }
    }, FEEDBACK_DELAY)

    return () => clearTimeout(timer)
  }, [choice, isCorrect, index])

  /* ───────── START ───────── */
  if (!started) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full p-6 text-center space-y-6">
  <div className="text-center space-y-4">
  <h1 className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-[9rem] tracking-tight">
    Credible
  </h1>
  <p className="text-muted-foreground text-lg">
    Can you tell real quotes from fake ones?
  </p>
</div>
            <Button size="lg" onClick={() => setStarted(true)}>
              Start Challenge
            </Button>
          </div>
        </div>

        {/* ───────── Footer ───────── */}
        <Footer />
      </div>
    )
  }

  /* ───────── END ───────── */
  if (finished) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md p-6 text-center space-y-4">
            <h2 className="font-serif text-4xl tracking-tight">Your score</h2>
            <p className="text-3xl font-semibold">
              {score} / {TOTAL_QUESTIONS}
            </p>
            <Button onClick={() => window.location.reload()}>Play again</Button>
          </div>
        </div>

        {/* ───────── Footer ───────── */}
        <Footer />
      </div>
    )
  }

  /* ───────── GAME ───────── */
  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-xl p-6 space-y-8">
          <p className="text-center text-sm text-muted-foreground">
            Question {index + 1} / {TOTAL_QUESTIONS}
          </p>

          <Card>
            <CardContent
              className={`pt-8 space-y-4 transition-opacity duration-200 ${
                choice ? "opacity-80" : "opacity-100"
              }`}
            >
              <p className="font-serif italic text-2xl leading-relaxed text-center">
                “{quote.text}”
              </p>
              <p className="text-sm text-muted-foreground text-center">
                — {quote.author}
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
              Fake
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

      {/* ───────── Footer ───────── */}
      <Footer />
    </div>
  )
}

export default App
