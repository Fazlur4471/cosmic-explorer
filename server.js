const express = require('express');
const axios = require('axios');
const app = express();
const port = 3001;

// Middleware to parse JSON and serve static files
app.use(express.json());
app.use(express.static('public'));

// In-memory storage for facts with IDs and likes
let facts = [
  { id: 1, fact: "A day on Venus is longer than its year.", category: "planets", likes: 0 },
  { id: 2, fact: "The Sun makes up 99.86% of the Solar System's mass.", category: "stars", likes: 0 },
  { id: 3, fact: "One million Earths could fit inside the Sun.", category: "stars", likes: 0 }
];

let factIdCounter = facts.length + 1;

// Get all locally stored facts
app.get('/api/facts', (req, res) => {
  res.json(facts);
});

// Add a new fact
app.post('/api/facts', (req, res) => {
  const newFact = req.body.fact;
  if (newFact && typeof newFact === 'string') {
    const factObj = {
      id: factIdCounter++,
      fact: newFact,
      category: "user-submitted", // Default category for user-submitted facts
      likes: 0
    };
    facts.push(factObj);
    res.status(201).json({ message: 'Fact added!', fact: newFact });
  } else {
    res.status(400).json({ message: 'Invalid fact!' });
  }
});

// Like a fact
app.post('/api/facts/:id/like', (req, res) => {
  const factId = parseInt(req.params.id);
  const fact = facts.find(f => f.id === factId);
  if (fact) {
    fact.likes = (fact.likes || 0) + 1;
    res.json({ likes: fact.likes });
  } else {
    res.status(404).json({ message: 'Fact not found' });
  }
});

// Get a random fact from the local array
app.get('/api/local-random-fact', (req, res) => {
  const randomIndex = Math.floor(Math.random() * facts.length);
  const randomFact = facts[randomIndex];
  res.json({ fact: randomFact.fact });
});

// Get a random space fact from NASA APOD API (with category filtering)
app.get('/api/nasa-random-fact', async (req, res) => {
  const category = req.query.category || 'all';
  try {
    const response = await axios.get('https://api.nasa.gov/planetary/apod', {
      params: {
        api_key: 'DEMO_KEY', // Replace with your own NASA API key
        count: 1
      }
    });
    let fact = response.data[0].explanation.split('.')[0] + '.';

    // Simulate category filtering (since APOD doesn't support categories directly)
    if (category !== 'all') {
      fact = `(${category.charAt(0).toUpperCase() + category.slice(1)}) ${fact}`;
    }

    res.json({ fact: fact });
  } catch (error) {
    console.error('Error fetching NASA fact:', error);
    res.status(500).json({ message: 'Failed to fetch space fact' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});