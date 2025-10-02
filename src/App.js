import { useState, useEffect } from "react";
import "./stylesheet.css";

const CATEGORIES = [
  { name: "technology", color: "#3b82f6" },
  { name: "science", color: "#16a34a" },
  { name: "finance", color: "#ef4444" },
  { name: "society", color: "#eab308" },
  { name: "entertainment", color: "#db2777" },
  { name: "health", color: "#14b8a6" },
  { name: "history", color: "#f97316" },
  { name: "news", color: "#8b5cf6" },
];

function App() {
  const [showForm, setShowForm] = useState(false);
  const [factList, setFactList] = useState([]);
  const [loadStatus, setLoadStatus] = useState(false);
  const [filter, setFilter] = useState("ALL");

  useEffect(function () {
    setLoadStatus(true);
    fetch("http://52.87.241.160:5001/api/facts")
      .then((response) => response.json())
      .then((data) => {
        setFactList(data);
        setLoadStatus(false);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);
  return (
    <>
      <Header showForm={showForm} setShowForm={setShowForm} />
      {showForm ? (
        <FactForm
          factList={factList}
          setFactList={setFactList}
          setShowForm={setShowForm}
        />
      ) : null}
      <main className="main">
        <CategoryFilter filter={filter} setFilter={setFilter} />
        {loadStatus ? (
          <Loading />
        ) : (
          <FactList
            factList={factList}
            setFactList={setFactList}
            filter={filter}
          />
        )}
      </main>
    </>
  );
}

function Header({ showForm, setShowForm }) {
  return (
    <header className="header">
      <div className="logo">
        <img src="logo.png" alt="Today I Learned Logo" />
        <h1>Today I Learned!</h1>
      </div>
      <button
        className="btn btn-larger btn-post"
        onClick={() => setShowForm((showForm) => !showForm)}
      >
        Share a fact
      </button>
    </header>
  );
}

function Loading() {
  return <p className="load">Loading...</p>;
}

function FactForm({ setFactList, setShowForm }) {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [category, setCategory] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (text && source && category) {
      const newFact = {
        id: Math.round(Math.random() * 100000),
        text,
        source,
        category,
        votesInteresting: 0,
        votesMindblow: 0,
        votesFalse: 0,
      };

      // POST the new fact to the server
      fetch("http://52.87.241.160:5001/api/facts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newFact),
      })
        .then((response) => response.json())
        .then((data) => {
          // Optionally: After successful upload, you can update your factList locally
          // or re-fetch the list from the server
          setFactList((facts) => [data.fact, ...facts]);

          // Reset the form fields and close the form
          setText("");
          setSource("");
          setCategory("");
          setShowForm((showForm) => !showForm);
        })
        .catch((error) => console.error("Error uploading data:", error));
    }
  }

  return (
    <form className="fact_form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Share a fact with the world..."
        value={text}
        onChange={(t) => setText(t.target.value)}
      />
      <span>{200 - text.length}</span>
      <input
        type="text"
        placeholder="Trustworthy Source..."
        value={source}
        onChange={(t) => setSource(t.target.value)}
      />
      <select
        value={category}
        onChange={(t) => setCategory(t.target.value.toLowerCase())}
      >
        <option value="">Choose a category</option>
        {CATEGORIES.map((category) => (
          <option key={category.name} value={category.name}>
            {category.name.toUpperCase()}
          </option>
        ))}
      </select>
      <button className="btn btn-larger">Post</button>
    </form>
  );
}

function CategoryFilter({ filter, setFilter }) {
  return (
    <aside>
      <ul>
        <li key="all" className="btn btn-all" onClick={() => setFilter("ALL")}>
          All
        </li>
        {CATEGORIES.map((category) => (
          <EachCategory
            key={category.name}
            category={category}
            setFilter={setFilter}
          />
        ))}
      </ul>
    </aside>
  );
}

function EachCategory({ category, setFilter }) {
  return (
    <li>
      <button
        className="btn btn-category"
        style={{ backgroundColor: category.color }}
        onClick={() => setFilter(category.name.toUpperCase())}
      >
        {category.name}
      </button>
    </li>
  );
}

function FactList({ factList, filter }) {
  // Explicitly derive the list of facts based on the filter
  if (filter !== "ALL") {
    factList = factList.filter(
      (fact) => fact.category.toUpperCase() === filter.toUpperCase()
    );
  }

  const emptyList = factList.length === 0;

  return emptyList ? (
    <p className="noFacts">No facts for this category yet. Create oneone!😛</p>
  ) : (
    <section>
      <ul className="factlist">
        {factList.map((fact) => (
          <Fact key={fact.id} eachFact={fact} />
        ))}
      </ul>
    </section>
  );
}

function Fact({ eachFact }) {
  const category = CATEGORIES.find((c) => c.name === eachFact.category);

  return (
    <li className="fact">
      <p>
        {eachFact.text}
        <a
          className="source"
          href={eachFact.source}
          target="_blank"
          rel="noreferrer"
        >
          (Source)
        </a>
      </p>
      <span
        className="tag"
        style={{
          backgroundColor: category ? category.color : null,
        }}
      >
        {eachFact.category}
      </span>
      <VoteButtons eachFact={eachFact} />
    </li>
  );
}

function VoteButtons({ eachFact }) {
  const [votesInteresting, setVotesInteresting] = useState(
    eachFact.votesInteresting
  );
  const [votesMindblow, setVotesMindblow] = useState(eachFact.votesMindblow);
  const [votesFalse, setVotesFalse] = useState(eachFact.votesFalse);

  function handleClick(SetVotesState, voteField) {
    SetVotesState((prevVotes) => {
      const updatedVotes = prevVotes + 1;

      // Update eachFact locally
      const updatedFact = { ...eachFact, [voteField]: updatedVotes };

      // Send updated fact to the backend
      fetch("http://52.87.241.160:5001/api/facts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFact),
      })
        .then((response) => response.json())
        .catch((error) => console.error("Error updating votes:", error));

      return updatedVotes;
    });
  }

  return (
    <div className="vote_buttons">
      <button
        className="vote_btn"
        onClick={() => handleClick(setVotesInteresting, "votesInteresting")}
      >
        👍 {votesInteresting}
      </button>
      <button
        className="vote_btn"
        onClick={() => handleClick(setVotesMindblow, "votesMindblow")}
      >
        🤯 {votesMindblow}
      </button>
      <button
        className="vote_btn"
        onClick={() => handleClick(setVotesFalse, "votesFalse")}
      >
        ⛔️ {votesFalse}
      </button>
    </div>
  );
}

export default App;
