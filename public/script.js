document.addEventListener('DOMContentLoaded', () => {
  const randomFactEl = document.getElementById('randomFact');
  const randomFactDisplay = document.getElementById('randomFactDisplay');
  const getFactBtn = document.getElementById('getFactBtn');
  const factCategory = document.getElementById('factCategory');
  const shareFactBtn = document.getElementById('shareFactBtn');
  const factInput = document.getElementById('factInput');
  const submitFactBtn = document.getElementById('submitFactBtn');
  const factsList = document.getElementById('factsList');
  const searchFacts = document.getElementById('searchFacts');
  const userPointsEl = document.getElementById('userPoints');

  // Initialize user points from localStorage
  let userPoints = localStorage.getItem('userPoints') || 0;
  userPointsEl.textContent = userPoints;

  // Fetch and display all facts
  function loadFacts(filter = '') {
    fetch('/api/facts')
      .then(response => response.json())
      .then(facts => {
        factsList.innerHTML = '';
        const filteredFacts = facts.filter(fact => fact.fact.toLowerCase().includes(filter.toLowerCase()));
        filteredFacts.forEach(factObj => {
          const li = document.createElement('li');
          li.className = 'list-group-item';
          li.innerHTML = `
            <span>${factObj.fact}</span>
            <div>
              <button class="btn btn-sm btn-outline-light like-btn" data-id="${factObj.id}">Like (${factObj.likes || 0})</button>
              <button class="btn btn-sm btn-outline-light share-btn">Share</button>
            </div>
          `;
          factsList.appendChild(li);
        });

        // Add event listeners for like and share buttons
        document.querySelectorAll('.like-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const factId = btn.getAttribute('data-id');
            fetch(`/api/facts/${factId}/like`, { method: 'POST' })
              .then(response => response.json())
              .then(data => {
                btn.textContent = `Like (${data.likes})`;
              })
              .catch(err => console.error('Error liking fact:', err));
          });
        });

        document.querySelectorAll('.share-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const factText = btn.parentElement.parentElement.querySelector('span').textContent;
            const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just learned this on Cosmic Explorer: ${factText} 🚀 #SpaceFacts`)}`;
            window.open(shareUrl, '_blank');
          });
        });
      })
      .catch(err => console.error('Error loading facts:', err));
  }

  // Get random space fact based on category
  getFactBtn.addEventListener('click', () => {
    randomFactEl.textContent = 'Fetching a cosmic fact...';
    randomFactDisplay.classList.remove('hidden');
    const category = factCategory.value;

    fetch(`/api/nasa-random-fact?category=${category}`)
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        randomFactEl.textContent = data.fact;
      })
      .catch(err => {
        console.error('Error fetching NASA fact:', err);
        randomFactEl.textContent = 'Failed to fetch a space fact. Try again!';
      });
  });

  // Share the random fact on X
  shareFactBtn.addEventListener('click', () => {
    const factText = randomFactEl.textContent;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just learned this on Cosmic Explorer: ${factText} 🚀 #SpaceFacts`)}`;
    window.open(shareUrl, '_blank');
  });

  // Submit new fact
  submitFactBtn.addEventListener('click', () => {
    const newFact = factInput.value.trim();
    if (!newFact) {
      alert('Please enter a fact!');
      return;
    }
    if (newFact.length > 280) {
      alert('Fact is too long! Keep it under 280 characters.');
      return;
    }

    fetch('/api/facts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fact: newFact })
    })
      .then(response => response.json())
      .then(data => {
        alert(data.message);
        factInput.value = '';
        loadFacts();

        // Award points for submitting a fact
        userPoints = parseInt(userPoints) + 10;
        localStorage.setItem('userPoints', userPoints);
        userPointsEl.textContent = userPoints;
      })
      .catch(err => alert('Error submitting fact!'));
  });

  // Search facts
  searchFacts.addEventListener('input', () => {
    const filter = searchFacts.value;
    loadFacts(filter);
  });

  // Load facts on page load
  loadFacts();
});