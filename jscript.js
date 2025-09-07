// API constants
const API_KEY = '2e5c21e537be7b58f116ef16bbb41c00';
const BASE_URL_SEARCH = 'https://gnews.io/api/v4/search';
const BASE_URL_HEADLINES = 'https://gnews.io/api/v4/top-headlines';

let country = 'in';  
let category = '';   
let page = 1;
let isSearchMode = false;
let currentKeyword = '';

alert("Welcome to News Feed App!");


// By country and category
async function fetchTopHeadlines(country, category, page = 1) {
  try {
    const url = `${BASE_URL_HEADLINES}?token=${API_KEY}&country=${country}&max=10&page=${page}${category ? '&topic=' + category : ''}`;
    console.log("Fetching from:", url);
    const response = await fetch(url);
    const data = await response.json();
    if (data.errors) {
      alert("API Error: " + data.errors);
      return [];
    }
    return data.articles

  } catch (error) {
    alert("Connection error: Please check your internet connection");
    return [];
  }
}


// By Keyword
async function searchNews(keyword, page = 1) {
  try {
    const url = `${BASE_URL_SEARCH}?token=${API_KEY}&q=${encodeURIComponent(keyword)}&max=10&page=${page}&lang=en`;
    console.log("Searching from:", url);
    const response = await fetch(url);
    const data = await response.json(); 
    if (data.errors) {
        alert("API Error:" + data.errors);
        return [];
    }
    return data.articles

  } catch (error) {
        alert('Error searching news:' + error);
        return [];
  }
}


// Displaying  news 
function displayNews(articles, freshLoad = true) {
    try{
        console.log(`Displaying ${articles.length} articles`);
        const cardsContainer = document.querySelector('.cards');
        
        
        if (freshLoad) {
            cardsContainer.innerHTML = '';  
        }
  
        if (!articles || articles.length === 0) {
            if (freshLoad) {
                cardsContainer.innerHTML = '<p class="no-results">No articles found</p>';
            }
            return;
        }  

        for (let i = 0; i < articles.length; i++) {
            const article = articles[i];
            const cardHtml = `
                <div class="card">
                    <img src="${article.image || './assets/logo.png'}" alt="${article.title}">
                    <div class="card-content">
                        <h3>${article.title}</h3>
                        <p>${article.description}</p>
                        <a href="${article.url}" target="_blank">Read More</a>
                    </div>
                </div>
                `;
            cardsContainer.innerHTML += cardHtml;
        }
    }catch(error){
        alert(error)
    }    
}

document.addEventListener('DOMContentLoaded', async function(){
    try{
        const countrys = document.querySelector('.country-dropdown');
        const categorys = document.querySelector('.category-dropdown');
        const form_data = document.querySelector('form');
        const loadMoreBtn = document.getElementById('load-more-btn');

        if (countrys) country = countrys.value;
        if (categorys) category = categorys.value;

        // Loads more content
        if(loadMoreBtn) {
            loadMoreBtn.addEventListener('click', async function() {
                page++;
                
                if(isSearchMode) {
                    const moreArticles = await searchNews(currentKeyword, page);
                    displayNews(moreArticles, false); 
                } else {
                    const moreHeadlines = await fetchTopHeadlines(country, category, page);
                    displayNews(moreHeadlines, false); 
                }
            });
        }

        // when user changes the country
        if(countrys){
            countrys.addEventListener('change', async function(){
                page = 1; 
                isSearchMode = false;
                country = this.value;
                const headlines = await fetchTopHeadlines(country, category, page);
                displayNews(headlines, true); 
            });
        }

        // when user changes the category
        if(categorys){
            categorys.addEventListener('change', async function(){
                page = 1;
                isSearchMode = false;
                category = this.value;
                const headlines = await fetchTopHeadlines(country, category, page);
                displayNews(headlines, true); 
            });
        }   

        // when user search for specific keyword
        if(form_data){
            form_data.addEventListener('submit', async function(event){
                event.preventDefault();
                page = 1; 
                const search_inp = document.querySelector('.searchbar');
                if(search_inp && search_inp.value.trim() !== ''){
                    currentKeyword = search_inp.value;
                    isSearchMode = true;
                    const headlines = await searchNews(currentKeyword, page);
                    displayNews(headlines, true); 
                } else {
                    isSearchMode = false;
                    const headlines = await fetchTopHeadlines(country, category, page);
                    displayNews(headlines, true); 
                }
            });
        }

        // Initial load
        const headlines = await fetchTopHeadlines(country, category, page);
        displayNews(headlines, true); 
    }catch(error){
        alert(error)
    }
});

