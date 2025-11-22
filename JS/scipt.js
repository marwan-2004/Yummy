// API Base URL
const API_URL = 'https://www.themealdb.com/api/json/v1/1/';

// DOM Elements
const sideNav = document.getElementById('sideNav');
const mainContent = document.getElementById('mainContent');
const menuToggle = document.getElementById('menuToggle');
const closeBtn = document.getElementById('closeBtn');
const mealsContainer = document.getElementById('mealsContainer');
const searchName = document.getElementById('searchName');
const searchLetter = document.getElementById('searchLetter');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const categoriesContainer = document.getElementById('categoriesContainer');
const areaContainer = document.getElementById('areaContainer');
const ingredientsContainer = document.getElementById('ingredientsContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const sendMessageBtn = document.getElementById('sendMessageBtn');
const recipeModal = document.getElementById('recipeModal');
const recipeCloseBtn = document.getElementById('recipeCloseBtn');
const recipeDetails = document.getElementById('recipeDetails')


const contactForm = document.getElementById('contact');
const contactName = document.getElementById('name');
const contactEmail = document.getElementById('email');
const contactphone = document.getElementById('phone');
const contactAge = document.getElementById('age');
const contactPassword = document.getElementById('password'); 
const contactRePassword = document.getElementById('repassword'); 

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    fetchRandomMeals();
    fetchCategories();
    fetchAreas();
    fetchIngredients();
    
    // Setup side navigation
    setupSideNav();
    
    // Setup navigation
    setupNavigation();
    
    // Setup search functionality
    setupSearch();
    
    // Setup contact form
    setupContact();

    setupRecipeModal();
});

//Side Navigation Setup
function setupSideNav() {
    // Toggle menu
    menuToggle.addEventListener('click', function() {
        sideNav.classList.toggle('open');
        mainContent.classList.toggle('shifted');
    });

    // Close menu
    closeBtn.addEventListener('click', function() {
        sideNav.classList.remove('open');
        mainContent.classList.remove('shifted');
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!sideNav.contains(e.target) && !menuToggle.contains(e.target)) {
            sideNav.classList.remove('open');
            mainContent.classList.remove('shifted');
        }
    });
}

// Navigation Setup
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Hide all sections
            sections.forEach(section => {
                section.classList.remove('active');
            });
            
            // Show target section
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            // Close side menu
            sideNav.classList.remove('open');
            mainContent.classList.remove('shifted');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// Search Setup
function setupSearch() {
    searchName.addEventListener('input', () => {
        const query = searchName.value.trim();
        if (query.length > 0) {
            searchMeals(query);
        } else {
            searchResults.innerHTML = ""; // clear results if empty
        }
    });

    searchLetter.addEventListener('input', () => {
        const letter = searchLetter.value.trim();

        // allow only 1 letter A–Z
        if (letter.length === 1 && /^[a-zA-Z]$/.test(letter)) {
            searchMeals(letter);
        } else {
            searchResults.innerHTML = "";
        }
    });
}





// Contact Setup


function setupRecipeModal() {
    recipeCloseBtn.addEventListener('click', closeRecipeModal);
    
    recipeModal.addEventListener('click', function(e) {
        if (e.target === recipeModal) {
            closeRecipeModal();
        }
    });
}

function closeRecipeModal() {
    recipeModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    recipeDetails.innerHTML = '';
}


function validateForm() {
    let isValid = true;

    const inputs = [contactName, contactEmail, contactphone, contactAge, contactPassword, contactRePassword];

    inputs.forEach(input => {
        if (!validateAllInputs(input)) {
            isValid = false;
            sendMessageBtn.disabled = true;
        }
        else if(validateAllInputs(input)){
            sendMessageBtn.disabled = false;
        }
    });

    
}


function validateAllInputs(element){
    let id = element.id;
    let val = element.value;
    
    let regex = {
        name:/^[A-Z][a-z]{3,8}$/,
        email:/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        password:/^[A-Za-z0-9]{8,}$/,
        repassword:/^[A-Za-z0-9]{8,}$/,
        phone:/^[0-9]{11}$/,
        age:/^[0-9]{1,2}$/
    };

    if(regex[id].test(val)){
        element.classList.add('is-valid');
        element.classList.remove('is-invalid');
        element.nextElementSibling.classList.replace('d-block','d-none');
        
        
        return true;
    }
    else{
        element.classList.add('is-invalid');
        element.classList.remove('is-valid');
        element.nextElementSibling.classList.replace('d-none','d-block');
        return false;
    }
}



// Show/Hide Loading Spinner
function showLoading() {
    loadingSpinner.classList.add('active');
}

function hideLoading() {
    loadingSpinner.classList.remove('active');
}

// Fetch Random Meals for Home Page
async function fetchRandomMeals() {
    showLoading();
    mealsContainer.innerHTML = '';
    
    try {
        const promises = [];
        for (let i = 0; i < 20; i++) {
            promises.push(fetch(API_URL + 'random.php').then(res => res.json()));
        }
        
        const results = await Promise.all(promises);
        const meals = results.map(data => data.meals[0]);
        
        displayMeals(meals, mealsContainer);
    } catch (error) {
        console.error('Error fetching random meals:', error);
        mealsContainer.innerHTML = '<div class="col-12"><p class="text-center text-danger">Failed to load meals. Please try again.</p></div>';
    } finally {
        hideLoading();
    }
}

// Search Meals
async function searchMeals(query) {
    showLoading();
    searchResults.innerHTML = '';
    
    try {
        const response = await fetch(API_URL + 'search.php?s=' + query);
        const data = await response.json();
        
        if (data.meals) {
            displayMeals(data.meals, searchResults);
        } else {
            searchResults.innerHTML = '<div class="col-12"><p class="text-center text-warning">No meals found. Try another search.</p></div>';
        }
    } catch (error) {
        console.error('Error searching meals:', error);
        searchResults.innerHTML = '<div class="col-12"><p class="text-center text-danger">Failed to search. Please try again.</p></div>';
    } finally {
        hideLoading();
    }
}

// Display Meals
function displayMeals(meals, container) {
    container.innerHTML = '';
    
    meals.forEach(meal => {
        const col = document.createElement('div');
        col.className = 'col-sm-6 col-md-4 col-lg-3';
        
        col.innerHTML = `
            <div class="meal-card">
                <div class="meal-card-img">
                    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                    <div class="meal-card-overlay">
                        <h3 class="meal-card-title">${meal.strMeal}</h3>
                    </div>
                </div>
            </div>
        `;
        
        const mealCard = col.querySelector('.meal-card');
         mealCard.addEventListener('click', function() {
            showRecipeDetails(meal.idMeal);
        });
        
        col.appendChild(mealCard);
        container.appendChild(col);
    });
}

// Fetch Categories
async function fetchCategories() {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'categories.php');
        const data = await response.json();
        
        displayCategories(data.categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        categoriesContainer.innerHTML = '<div class="col-12"><p class="text-center text-danger">Failed to load categories.</p></div>';
    } finally {
        hideLoading();
    }
}

// Display Categories
function displayCategories(categories) {
    categoriesContainer.innerHTML = '';
    
    categories.forEach(category => {
        const col = document.createElement('div');
        col.className = 'col-sm-6 col-md-4 col-lg-3';
        
        col.innerHTML = `
            <div class="category-card" onclick="filterByCategory('${category.strCategory}')">
                <div class="category-card-img">
                    <img src="${category.strCategoryThumb}" alt="${category.strCategory}">
                    <div class="category-card-overlay">
                        <h3 class="category-card-title">${category.strCategory}</h3>
                    </div>
                </div>
                <div class="category-card-body">
                    <p class="category-card-text">${category.strCategoryDescription}</p>
                </div>
            </div>
        `;
        
        categoriesContainer.appendChild(col);
    });
}

// Filter by Category
async function filterByCategory(category) {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'filter.php?c=' + category);
        const data = await response.json();
        
        if (data.meals) {
            displayMeals(data.meals, mealsContainer);
            
            // Switch to home section
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById('home').classList.add('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error filtering by category:', error);
    } finally {
        hideLoading();
    }
}

// Fetch Areas
async function fetchAreas() {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'list.php?a=list');
        const data = await response.json();
        
        displayAreas(data.meals);
    } catch (error) {
        console.error('Error fetching areas:', error);
        areaContainer.innerHTML = '<div class="col-12"><p class="text-center text-danger">Failed to load areas.</p></div>';
    } finally {
        hideLoading();
    }
}

// Display Areas
function displayAreas(areas) {
    areaContainer.innerHTML = '';
    
    areas.forEach(area => {
        const col = document.createElement('div');
        col.className = 'col-6 col-sm-4 col-md-3 ';
        
        col.innerHTML = `
            <div class="area-card" onclick="filterByArea('${area.strArea}')">
                <div class="area-icon"><i class="fa-solid fa-house-laptop"></i></div>
                <div class="area-name">${area.strArea}</div>
            </div>
        `;
        
        areaContainer.appendChild(col);
    });
}

// Filter by Area
async function filterByArea(area) {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'filter.php?a=' + area);
        const data = await response.json();
        
        if (data.meals) {
            displayMeals(data.meals, mealsContainer);
            
            // Switch to home section
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById('home').classList.add('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error filtering by area:', error);
    } finally {
        hideLoading();
    }
}

// Fetch Ingredients
async function fetchIngredients() {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'list.php?i=list');
        const data = await response.json();
        
        displayIngredients(data.meals.slice(0, 20));
    } catch (error) {
        console.error('Error fetching ingredients:', error);
        ingredientsContainer.innerHTML = '<div class="col-12"><p class="text-center text-danger">Failed to load ingredients.</p></div>';
    } finally {
        hideLoading();
    }
}

// Display Ingredients
function displayIngredients(ingredients) {
    ingredientsContainer.innerHTML = '';
    
    ingredients.forEach(ingredient => {
        const col = document.createElement('div');
        col.className = 'col-6 col-sm-4 col-md-3';
        
        col.innerHTML = `
            <div class="ingredient-card" onclick="filterByIngredient('${ingredient.strIngredient}')">
                <div class="ingredient-icon"><i class="fa-solid fa-drumstick-bite"></i></div>
                <div class="ingredient-name">${ingredient.strIngredient}</div>
                <div class="ingredient-description">${ingredient.strDescription.split(" ").slice(0, 20).join(" ")}</div>
            </div>
        `;
        
        ingredientsContainer.appendChild(col);
    });
}

// Filter by Ingredient
async function filterByIngredient(ingredient) {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'filter.php?i=' + ingredient);
        const data = await response.json();
        
        if (data.meals) {
            displayMeals(data.meals, mealsContainer);
            
            // Switch to home section
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById('home').classList.add('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error filtering by ingredient:', error);
    } finally {
        hideLoading();
    }
}


async function showRecipeDetails(mealId) {
    showLoading();
    
    try {
        const response = await fetch(API_URL + 'lookup.php?i=' + mealId);
        const data = await response.json();
        
        if (data.meals && data.meals.length > 0) {
            const meal = data.meals[0];
            displayRecipeDetails(meal);
            recipeModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    } catch (error) {
        console.error('Error fetching recipe details:', error);
    } finally {
        hideLoading();
    }
}

// Display Recipe Details
function displayRecipeDetails(meal) {
    recipeDetails.innerHTML = '';

    // Ingredients
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(`${measure} ${ingredient}`);
        }
    }

    // Tags
    const tags = meal.strTags ? meal.strTags.split(',') : [];
    const tagsStr = tags.map(tag =>
        `<li class="alert alert-danger m-2 p-1">${tag}</li>`
    ).join("");

    // Build HTML
    let cartona = `
        <div class="col-md-4">
            <img class="w-100 rounded-3" src="${meal.strMealThumb}">
            <h2>${meal.strMeal}</h2>
        </div>

        <div class="col-md-8">
            <h2>Instructions</h2>
            <p>${meal.strInstructions}</p>

            <h3><b>Area:</b> ${meal.strArea}</h3>
            <h3><b>Category:</b> ${meal.strCategory}</h3>

            <h3>Ingredients:</h3>
            <ul class="list-unstyled d-flex g-3 flex-wrap">
                ${ingredients.map(ing => `<li class="alert alert-info m-2 p-1">${ing}</li>`).join("")}
            </ul>

            <h3>Tags:</h3>
            <ul class="list-unstyled d-flex g-3 flex-wrap">
                ${tagsStr}
            </ul>

            <a target="_blank" href="${meal.strSource}" class="btn btn-success">Source</a>
            <a target="_blank" href="${meal.strYoutube}" class="btn btn-danger">Youtube</a>
        </div>
    `;
    const recipeCloseBtn = document.getElementById('recipeCloseBtn');
    recipeCloseBtn.addEventListener('click', closeRecipeModal);

    recipeDetails.innerHTML = cartona;
    
}
