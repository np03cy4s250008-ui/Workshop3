const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// =======================
// Render Movies to Page
// =======================
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');
        movieElement.dataset.id = movie.id; // store id on element

        const info = document.createElement('p');
        info.innerHTML = `<strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}`;

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.classList.add('edit-btn');

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.classList.add('delete-btn');

        movieElement.appendChild(info);
        movieElement.appendChild(editBtn);
        movieElement.appendChild(deleteBtn);

        movieListDiv.appendChild(movieElement);
    });
}

// =======================
// Fetch Movies (GET)
// =======================
function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies:', error));
}

fetchMovies();

// =======================
// Search Movies
// =======================
searchInput.addEventListener('input', function () {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredMovies = allMovies.filter(movie => {
        const title = movie.title ? movie.title.toLowerCase() : '';
        const genre = movie.genre ? movie.genre.toLowerCase() : '';
        return title.includes(searchTerm) || genre.includes(searchTerm);
    });

    renderMovies(filteredMovies);
});

// =======================
// Add Movie (POST)
// =======================
form.addEventListener('submit', function (event) {
    event.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie),
    })
        .then(response => response.json())
        .then(() => {
            form.reset();
            fetchMovies();
        })
        .catch(error => console.error('Error adding movie:', error));
});

// =======================
// Handle Edit / Delete Clicks
// (event delegation)
// =======================
movieListDiv.addEventListener('click', (event) => {
    const movieItem = event.target.closest('.movie-item');
    if (!movieItem) return; // clicked outside

    const id = movieItem.dataset.id;
    const movie = allMovies.find(m => String(m.id) === String(id));

    if (!movie) return;

    if (event.target.classList.contains('edit-btn')) {
        editMoviePrompt(movie);
    } else if (event.target.classList.contains('delete-btn')) {
        deleteMovie(id);
    }
});

// =======================
// Edit Movie (Prompt)
// =======================
function editMoviePrompt(movie) {
    const newTitle = prompt('Enter new Title:', movie.title);
    const newYearStr = prompt('Enter new Year:', movie.year);
    const newGenre = prompt('Enter new Genre:', movie.genre);

    if (newTitle && newYearStr && newGenre) {
        const updatedMovie = {
            id: movie.id,
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        };
        updateMovie(movie.id, updatedMovie);
    }
}

// =======================
// Update Movie (PUT)
// =======================
function updateMovie(movieId, updatedMovieData) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData),
    })
        .then(response => response.json())
        .then(() => {
            fetchMovies();
        })
        .catch(error => console.error('Error updating movie:', error));
}

// =======================
// Delete Movie (DELETE)
// =======================
function deleteMovie(movieId) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'DELETE',
    })
        .then(() => {
            fetchMovies();
        })
        .catch(error => console.error('Error deleting movie:', error));
}
