import { useState, useEffect, useRef } from "react";
import { useDiary } from "./useDiary.js";
import { chosen } from "./logic/recipes.js";
import ProfileBar from "./components/ProfileBar.jsx";
import LeaveDialog from "./components/LeaveDialog.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import RecipePage from "./pages/RecipePage.jsx";
import RecipeFormPage from "./pages/RecipeFormPage.jsx";
import RatingPage from "./pages/RatingPage.jsx";
import ComparisonPage from "./pages/ComparisonPage.jsx";
export default function App() {
  const model = useDiary();
  return (
    <>
      {model.warning && (
        <div className="notice" role="alert">
          {model.warning}
        </div>
      )}
      {model.user ? (
        <Diary key={model.user.id + ":" + model.revision} model={model} />
      ) : (
        <LoginPage login={model.login} />
      )}
      <div id="toast" role="status">
        {model.notice}
      </div>
    </>
  );
}
function Diary({ model }) {
  const [view, setView] = useState({ page: "home" });
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [showLegacy, setShowLegacy] = useState(true);
  const destination = useRef(null);
  const recipe = model.db.recipes.find((r) => r.id === view.rid);
  const attempt = recipe?.attempts.find((a) => a.id === view.aid);
  const { page } = view;
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = document.querySelector("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }, [view]);
  useEffect(() => {
    if (!dirty) return;
    function prevent(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);
  function go(page, rid = view.rid, aid = view.aid) {
    setDirty(false);
    setView(page === "home" || page === "new" ? { page } : { page, rid, aid });
  }
  function open(r, a = chosen(r)) {
    go("recipe", r.id, a.id);
  }
  function leave(target) {
    setLeaving(null);
    if (target === "logout") model.logout();
    else if (page === "recipe" || page === "new") go("home");
    else go("recipe");
  }
  function ask(target) {
    if (dirty) setLeaving(target);
    else leave(target);
  }
  function saveBeforeLeaving() {
    destination.current = leaving;
    setLeaving(null);
    const editor = document.getElementById("editor");
    editor.requestSubmit(
      editor.querySelector("button[value=draft]") || undefined,
    );
    destination.current = null;
  }
  function finish(diary, rid, aid, message) {
    const exit = destination.current === "logout";
    if (model.save(diary, message, exit ? "saveExit" : "edit") && !exit)
      go("recipe", rid, aid);
  }
  const editorProps = {
    model,
    recipe,
    attempt,
    finish,
    markDirty: () => setDirty(true),
  };
  return (
    <>
      <ProfileBar email={model.user.email} onExit={() => ask("logout")} />
      <main className={page === "home" ? "home" : ""}>
        {page !== "home" && (
          <button className="btn btn-ghost back" onClick={() => ask("back")}>
            ← Назад
          </button>
        )}
        {page === "home" && (
          <HomePage
            model={model}
            open={open}
            create={() => go("new")}
            showLegacy={showLegacy}
            onLater={() => setShowLegacy(false)}
          />
        )}
        {page === "recipe" && (
          <RecipePage
            key={attempt.id}
            recipe={recipe}
            attempt={attempt}
            model={model}
            open={open}
            go={go}
          />
        )}
        {["new", "edit", "repeat"].includes(page) && (
          <RecipeFormPage {...editorProps} mode={page} />
        )}
        {page === "rating" && <RatingPage {...editorProps} />}
        {page === "compare" && (
          <ComparisonPage recipe={recipe} attempt={attempt} />
        )}
      </main>
      {leaving && (
        <LeaveDialog
          exit={leaving === "logout"}
          rating={page === "rating"}
          save={saveBeforeLeaving}
          cancel={() => setLeaving(null)}
          discard={() => leave(leaving)}
        />
      )}
    </>
  );
}
