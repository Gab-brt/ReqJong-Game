import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";


const pairs = [
  {
    id: "login",
    req: "REQ-01: Users must securely log in before accessing their dashboard.",
    impl: "Implement authentication with hashed passwords and session tokens.",
    explanation: "Authentication is the technical implementation that verifies user identity before access is granted.",
  },
  {
    id: "password",
    req: "REQ-02: The system must help users recover access if they forget their password.",
    impl: "Add a password reset flow using a time-limited email link.",
    explanation: "A reset flow with expiring links directly supports account recovery while limiting security risks.",
  },
  {
    id: "performance",
    req: "REQ-03: Search results must load quickly even with many records.",
    impl: "Use database indexing and paginated API responses.",
    explanation: "Indexing and pagination address the non-functional performance requirement.",
  },
  {
    id: "audit",
    req: "REQ-04: Administrators must know who changed critical data and when.",
    impl: "Create an audit log storing user, action, timestamp, and changed fields.",
    explanation: "An audit log creates traceability for critical modifications.",
  },
];

const scenarios = [
  {
    id: 1,
    title: "Scenario 1 — Start and complete the guided tutorial",
    userGoal: "Understand the core rule: select one Requirement tile and one matching Implementation tile.",
    start: "Home screen",
    steps: ["Click Start Mission", "Open Tutorial Level", "Select REQ-01", "Select the authentication implementation", "Confirm the pair"],
    success: "The player receives Correct Match feedback and understands why the pair is valid.",
  },
  {
    id: 2,
    title: "Scenario 2 — Recover from a wrong match",
    userGoal: "Verify that corrective feedback helps the player reconsider an incorrect decision.",
    start: "Level 1 board",
    steps: ["Select REQ-03", "Select the audit log implementation", "Confirm", "Read the warning", "Try again with indexing and pagination"],
    success: "The player corrects the error without abandoning the task.",
  },
  {
    id: 3,
    title: "Scenario 3 — Finish a level and inspect progression",
    userGoal: "Clear the available board, view score, accuracy, stars, and access profile/leaderboard.",
    start: "In-game board after tutorial",
    steps: ["Match all visible pairs", "Use Hint if needed", "Finish the board", "Open Results", "Open Profile or Leaderboard"],
    success: "The player reaches the results screen and understands progression feedback.",
  },
];

const testFindings = [
  { task: "Scenario 1", completion: "— / 5", time: "—", insights: ["Check whether users distinguish Requirement vs Implementation tiles instantly.", "Observe if the first success message is clear enough.", "Record whether the tutorial feels too long or too short."] },
  { task: "Scenario 2", completion: "— / 5", time: "—", insights: ["Check whether wrong-match feedback explains the mismatch, not only the error.", "Observe if users know how to retry after a mistake.", "Record frustration signs when requirements are semantically close."] },
  { task: "Scenario 3", completion: "— / 5", time: "—", insights: ["Check whether score, stars, and accuracy are understandable.", "Observe if profile and leaderboard motivate replay.", "Record whether users want a replay or next-level button first."] },
];

function Tile({ tile, selected, matched, onClick }) {
  const isReq = tile.kind === "req";
  return (
    <button
      onClick={() => !matched && onClick(tile)}
      className={`min-h-[110px] rounded-2xl border p-3 text-left text-sm shadow-sm transition-all ${matched ? "opacity-30 line-through" : "hover:-translate-y-1 hover:shadow-md"} ${selected ? "ring-4 ring-slate-400" : ""} ${isReq ? "bg-amber-50 border-amber-200" : "bg-sky-50 border-sky-200"}`}
    >
      <div className="mb-2 flex items-center justify-between">
        <Badge variant="secondary">{isReq ? "Requirement" : "Implementation"}</Badge>
        {matched && <span aria-label="matched">✓</span>}
      </div>
      <div className="font-medium leading-snug">{tile.text}</div>
    </button>
  );
}

function Header({ screen, setScreen }) {
  return (
    <div className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-900 px-3 py-2 text-sm font-bold text-white">ReqJong</div>
          <span className="hidden text-sm text-slate-500 md:inline">The Implementation Match</span>
        </div>
        <div className="flex gap-2">
          {["home", "play", "results", "profile", "testing"].map((item) => (
            <Button key={item} variant={screen === item ? "default" : "ghost"} size="sm" onClick={() => setScreen(item)}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ReqJongPrototype() {
  const [screen, setScreen] = useState("home");
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState(false);

  const tiles = useMemo(() => {
    const reqTiles = pairs.map((p, i) => ({ uid: `r-${p.id}`, pairId: p.id, kind: "req", text: p.req, order: i }));
    const implTiles = [pairs[2], pairs[0], pairs[3], pairs[1]].map((p, i) => ({ uid: `i-${p.id}`, pairId: p.id, kind: "impl", text: p.impl, order: i }));
    return [...reqTiles, ...implTiles];
  }, []);

  const selectTile = (tile) => {
    setFeedback(null);
    if (selected.some((t) => t.uid === tile.uid)) {
      setSelected(selected.filter((t) => t.uid !== tile.uid));
      return;
    }
    if (selected.length === 2) setSelected([tile]);
    else setSelected([...selected, tile]);
  };

  const confirm = () => {
    if (selected.length !== 2) {
      setFeedback({ type: "warn", title: "Select two tiles", body: "Choose one Requirement tile and one Implementation tile before confirming." });
      return;
    }
    const [a, b] = selected;
    const selectedKinds = new Set(selected.map((t) => t.kind));
    setMoves((m) => m + 1);
    if (selectedKinds.size !== 2) {
      setFeedback({ type: "wrong", title: "Invalid pair type", body: "A valid pair must contain exactly one requirement and one implementation." });
      setScore((s) => Math.max(0, s - 5));
      return;
    }
    if (a.pairId === b.pairId) {
      const pair = pairs.find((p) => p.id === a.pairId);
      setMatched([...matched, a.uid, b.uid]);
      setSelected([]);
      setScore((s) => s + 100);
      setFeedback({ type: "correct", title: "Correct Match!", body: pair.explanation });
      if (matched.length + 2 >= tiles.length) setTimeout(() => setScreen("results"), 700);
    } else {
      setFeedback({ type: "wrong", title: "Not the best match", body: "Compare the user need with the technical effect. The implementation must directly satisfy the requirement, not only be related to software quality." });
      setScore((s) => Math.max(0, s - 10));
    }
  };

  const resetGame = () => {
    setSelected([]);
    setMatched([]);
    setFeedback(null);
    setScore(0);
    setMoves(0);
    setHint(false);
    setScreen("play");
  };

  const completion = Math.round((matched.length / tiles.length) * 100);
  const accuracy = moves === 0 ? 100 : Math.round((matched.length / 2 / moves) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header screen={screen} setScreen={setScreen} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {screen === "home" && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 md:grid-cols-[1.2fr_.8fr]">
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="p-8">
                <Badge className="mb-4">Click-through prototype</Badge>
                <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">Restore the broken software project.</h1>
                <p className="mb-6 max-w-2xl text-lg text-slate-600">You are a Crisis Software Architect. Match scrambled client requirements with their correct technical implementations before the release collapses.</p>
                <div className="mb-8 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl bg-white p-4"><div className="mb-2 text-xl">🎯</div><b>Learn by matching</b><p className="text-sm text-slate-500">Requirements engineering through applied decisions.</p></div>
                  <div className="rounded-2xl bg-white p-4"><div className="mb-2 text-xl">⏱️</div><b>Fast boards</b><p className="text-sm text-slate-500">Short sessions with score, accuracy, and stars.</p></div>
                  <div className="rounded-2xl bg-white p-4"><div className="mb-2 text-xl">👥</div><b>Progression</b><p className="text-sm text-slate-500">Profiles, badges, and leaderboard motivation.</p></div>
                </div>
                <Button size="lg" onClick={() => setScreen("play")}>Start Mission →</Button>
              </CardContent>
            </Card>
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="p-6">
                <h2 className="mb-4 text-2xl font-bold">Mission Brief</h2>
                <div className="space-y-4 text-sm text-slate-600">
                  <p><b>Goal:</b> clear the board by validating correct requirement-to-implementation pairs.</p>
                  <p><b>Rule:</b> select one yellow Requirement tile and one blue Implementation tile.</p>
                  <p><b>Feedback:</b> correct matches disappear; wrong matches stay and receive an explanation.</p>
                  <p><b>Learning outcome:</b> improve the ability to translate business needs into technical tasks.</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {screen === "play" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold">Level 1 — Login Rescue</h2>
                    <p className="text-sm text-slate-500">Match visible tiles. This prototype keeps the board 2D for MVP usability testing.</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">Score: {score}</Badge>
                    <Badge variant="outline">Moves: {moves}</Badge>
                    <Badge variant="outline">Accuracy: {accuracy}%</Badge>
                  </div>
                </div>
                <Progress value={completion} className="mb-5" />
                <div className="grid gap-3 md:grid-cols-2">
                  {tiles.map((tile) => (
                    <Tile key={tile.uid} tile={tile} selected={selected.some((t) => t.uid === tile.uid)} matched={matched.includes(tile.uid)} onClick={selectTile} />
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={confirm}>Confirm pair</Button>
                  <Button variant="outline" onClick={() => setHint(true)}>💡 Hint</Button>
                  <Button variant="outline" onClick={() => setFeedback({ type: "warn", title: "Shuffle preview", body: "In the real game, shuffle would rearrange remaining tiles and slightly reduce the final score." })}>🔀 Shuffle</Button>
                  <Button variant="ghost" onClick={resetGame}>↻ Restart</Button>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <Card className="rounded-3xl shadow-sm">
                <CardContent className="p-5">
                  <h3 className="mb-3 text-lg font-bold">Selected pair</h3>
                  {selected.length === 0 ? <p className="text-sm text-slate-500">No tile selected yet.</p> : selected.map((t) => <div key={t.uid} className="mb-2 rounded-xl bg-white p-3 text-sm">{t.text}</div>)}
                </CardContent>
              </Card>
              {hint && <Card className="rounded-3xl border-amber-200 bg-amber-50 shadow-sm"><CardContent className="p-5 text-sm"><b>Hint:</b> REQ-01 is about secure login. Look for authentication, hashed passwords, and session tokens.</CardContent></Card>}
              {feedback && (
                <Card className={`rounded-3xl shadow-sm ${feedback.type === "correct" ? "border-green-200 bg-green-50" : feedback.type === "wrong" ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}`}>
                  <CardContent className="p-5">
                    <div className="mb-2 flex items-center gap-2 font-bold"><span>{feedback.type === "correct" ? "✓" : feedback.type === "wrong" ? "✕" : "💡"}</span>{feedback.title}</div>
                    <p className="text-sm text-slate-600">{feedback.body}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {screen === "results" && (
          <Card className="mx-auto max-w-3xl rounded-3xl shadow-sm">
            <CardContent className="p-8 text-center">
              <div className="mx-auto mb-4 text-6xl">🏆</div>
              <h2 className="mb-2 text-4xl font-black">Project Stabilized</h2>
              <p className="mb-6 text-slate-600">The documentation crisis is under control. Review your performance and continue improving.</p>
              <div className="mb-6 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm"><b className="text-2xl">{score}</b><p className="text-sm text-slate-500">Score</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><b className="text-2xl">{accuracy}%</b><p className="text-sm text-slate-500">Accuracy</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><b className="text-2xl">★★★</b><p className="text-sm text-slate-500">Star rating</p></div>
              </div>
              <div className="flex justify-center gap-3">
                <Button onClick={resetGame}>Replay level</Button>
                <Button variant="outline" onClick={() => setScreen("profile")}>View progression</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {screen === "profile" && (
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
              <TabsTrigger value="badges">Badges</TabsTrigger>
            </TabsList>
            <TabsContent value="profile"><Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h2 className="mb-4 text-2xl font-bold">Player Profile</h2><div className="grid gap-4 md:grid-cols-4"><div className="rounded-2xl bg-white p-4">Total matches<br/><b className="text-2xl">42</b></div><div className="rounded-2xl bg-white p-4">Best streak<br/><b className="text-2xl">8</b></div><div className="rounded-2xl bg-white p-4">Accuracy<br/><b className="text-2xl">87%</b></div><div className="rounded-2xl bg-white p-4">XP<br/><b className="text-2xl">1,240</b></div></div></CardContent></Card></TabsContent>
            <TabsContent value="leaderboard"><Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h2 className="mb-4 text-2xl font-bold">Class Leaderboard</h2>{["Mila", "Gabriel", "Nora", "Alex", "Theo"].map((name, i) => <div key={name} className="mb-2 flex items-center justify-between rounded-2xl bg-white p-4"><span>{i + 1}. {name}</span><b>{980 - i * 70} pts</b></div>)}</CardContent></Card></TabsContent>
            <TabsContent value="badges"><Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h2 className="mb-4 text-2xl font-bold">Badges</h2><div className="grid gap-3 md:grid-cols-3">{["Accuracy Master", "Speed Demon", "7-Day Streak"].map((badge) => <div key={badge} className="rounded-2xl bg-white p-4"><div className="mb-2 text-xl">⭐</div><b>{badge}</b><p className="text-sm text-slate-500">Locked in full version</p></div>)}</div></CardContent></Card></TabsContent>
          </Tabs>
        )}

        {screen === "testing" && (
          <div className="space-y-6">
            <Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h2 className="mb-2 text-3xl font-black">Usability testing package</h2><p className="text-slate-600">Use these three scenarios with five users. Replace placeholder metrics with observed completion rate and time.</p></CardContent></Card>
            <div className="grid gap-4 lg:grid-cols-3">{scenarios.map((s) => <Card key={s.id} className="rounded-3xl shadow-sm"><CardContent className="p-5"><Badge className="mb-3">Task {s.id}</Badge><h3 className="mb-2 text-lg font-bold">{s.title}</h3><p className="mb-2 text-sm"><b>User goal:</b> {s.userGoal}</p><p className="mb-2 text-sm"><b>Start:</b> {s.start}</p><ol className="mb-3 list-decimal pl-5 text-sm text-slate-600">{s.steps.map((step) => <li key={step}>{step}</li>)}</ol><p className="text-sm"><b>Success criterion:</b> {s.success}</p></CardContent></Card>)}</div>
            <Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h3 className="mb-4 text-xl font-bold">Findings table to submit after real tests</h3><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-3">Task</th><th className="p-3">Completion rate</th><th className="p-3">Average time</th><th className="p-3">Three key insights</th></tr></thead><tbody>{testFindings.map((row) => <tr key={row.task} className="border-b align-top"><td className="p-3 font-medium">{row.task}</td><td className="p-3">{row.completion}</td><td className="p-3">{row.time}</td><td className="p-3"><ul className="list-disc pl-5">{row.insights.map((i) => <li key={i}>{i}</li>)}</ul></td></tr>)}</tbody></table></div></CardContent></Card>
            <Card className="rounded-3xl shadow-sm"><CardContent className="p-6"><h3 className="mb-3 text-xl font-bold">Top-three prioritisation method</h3><p className="mb-4 text-sm text-slate-600">Score each insight from 1 to 5 for Impact, Frequency, and Effort. Priority score = (Impact × Frequency) / Effort. Select the three highest scores.</p><div className="grid gap-3 md:grid-cols-3"><div className="rounded-2xl bg-white p-4"><b>Example priority 1</b><p className="text-sm text-slate-500">Clarify tile categories visually.</p></div><div className="rounded-2xl bg-white p-4"><b>Example priority 2</b><p className="text-sm text-slate-500">Improve wrong-match explanation.</p></div><div className="rounded-2xl bg-white p-4"><b>Example priority 3</b><p className="text-sm text-slate-500">Move next/replay buttons higher.</p></div></div></CardContent></Card>
          </div>
        )}
      </main>
    </div>
  );
}
