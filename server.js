const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5001;

// Allow cross-origin requests (React frontend runs on a different port during development)
app.use(cors());
app.use(express.json());

const factsFile = path.join(__dirname, "facts.json");

if (!fs.existsSync(factsFile)) {
  fs.writeFileSync(factsFile, JSON.stringify([])); // Initialize an empty JSON array
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on http://<your-ec2-public-ip>:${PORT}`);
});

// Serve JSON data from facts.json
app.get("/api/facts", (req, res) => {
  fs.readFile(path.join(__dirname, "facts.json"), "utf-8", (err, data) => {
    if (err) {
      res.status(500).json({ error: "Error reading JSON file" });
    } else {
      res.json(JSON.parse(data)); // Send the JSON data as response
    }
  });
});

app.post("/api/facts", (req, res) => {
  const newFact = req.body;
  fs.readFile(path.join(__dirname, "facts.json"), "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error reading file" });
    let facts = JSON.parse(data);

    facts.push(newFact);

    fs.writeFile(
      path.join(__dirname, "facts.json"),
      JSON.stringify(facts, null, 2),
      (err) => {
        if (err) return res.status(500).json({ message: "Error writing file" });

        res.status(201).json({ fact: newFact });
      }
    );
  });
});

app.patch("/api/facts", (req, res) => {
  const updateFact = req.body;

  fs.readFile(path.join(__dirname, "facts.json"), "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    let facts = JSON.parse(data);

    // Find the fact to update
    const factIndex = facts.findIndex((fact) => fact.id === updateFact.id);

    if (factIndex === -1) {
      return res.status(404).json({ message: "Fact not found" });
    }

    // Update the specific fact
    facts[factIndex] = { ...facts[factIndex], ...updateFact };

    // Write the updated facts back to the file
    fs.writeFile(
      path.join(__dirname, "facts.json"),
      JSON.stringify(facts, null, 2),
      (err) => {
        if (err) {
          return res.status(500).json({ message: "Error writing file" });
        }

        res.status(200).json({ updatedFact: facts[factIndex] });
      }
    );
  });
});
