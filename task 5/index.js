
    const searchInput = document.getElementById('searchInput');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');
    const errorDiv = document.getElementById('error');

    let debounceTimer = null;
    let currentController = null;

    // API налаштування
    const API_KEY = '86be0390dfmsh9452102c8419a03p1d3105jsne2ef875a110c'; // ваш RapidAPI ключ
    const API_URL = 'https://youtube-search-and-download.p.rapidapi.com/search';


    const HARD_LIMIT = 500;

    searchInput.addEventListener('input', function (e) {
    const query = e.target.value.trim();

    // Очищаємо попередній таймер
    if (debounceTimer) clearTimeout(debounceTimer);

    // Скасовуємо попередній запит/цикл
    if (currentController) currentController.abort();

    // Якщо інпут порожній — чистимо і виходимо
    if (!query) {
    results.innerHTML = '';
    hideError();
    return;
}

    // Debounce 500ms
    debounceTimer = setTimeout(() => {
    searchVideosAllPages(query);
}, 500);
});

    async function searchVideosAllPages(query) {
    showLoading();
    hideError();
    results.innerHTML = '';

    // Новий контролер для поточного пошуку
    currentController = new AbortController();

    try {
    let nextToken = null; // інколи називається 'next', інколи 'cursorNext'
    let totalCollected = 0;

    do {
    const page = await fetchSearchPage(query, nextToken, currentController.signal);

    // API на 2 пагинации
    nextToken = page.next || page.cursorNext || null;

    // Відмальовуємо странічку (append)
    appendResults(page);

    //  обмеження
    totalCollected += (page.contents || []).filter(i => i.video).length;
    if (totalCollected >= HARD_LIMIT) {
    showError(`Показано перші ${HARD_LIMIT} результатів (досягнуто ліміт). Уточніть запит, щоб звузити пошук.`);
    break;
}

    // Якщо користувач скасував
    if (currentController.signal.aborted) break;

} while (nextToken);

    if (!results.children.length) {
    results.innerHTML = '<p>Відео не знайдено</p>';
}
} catch (error) {
    if (error.name !== 'AbortError') {
    console.error(error);
    showError('Помилка пошуку. Спробуйте ще раз.');
}
} finally {
    hideLoading();
}
}

    async function fetchSearchPage(query, nextToken, signal) {
    const url = new URL(API_URL);
    url.searchParams.set('query', query);
    if (nextToken) url.searchParams.set('next', nextToken);

    const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
    'X-RapidAPI-Key': API_KEY,
    'X-RapidAPI-Host': 'youtube-search-and-download.p.rapidapi.com'
},
    signal
});

    if (!response.ok) {
    const txt = await response.text().catch(() => '');
    console.warn('API error', response.status, txt);
    throw new Error('Помилка API');
}

    return response.json();
}

    function appendResults(data) {
    if (!data?.contents?.length) return;

    const videos = data.contents.filter(item => item.video);

    for (const item of videos) {
    const video = item.video;
    const videoDiv = document.createElement('div');
    videoDiv.className = 'video-item clearfix';

    const thumb = video.thumbnails?.[0]?.url || '';
    const title = escapeHtml(video.title || 'Без назви');
    const channel = escapeHtml(video.channelName || 'Невідомий канал');

    videoDiv.innerHTML = `
        <img src="${thumb}"
             alt="thumbnail"
             class="video-thumbnail"
             onerror="this.style.display='none'">
        <div class="video-info">
          <div class="video-title">${title}</div>
          <div class="video-channel">${channel}</div>
        </div>
      `;

    videoDiv.addEventListener('click', () => {
    if (video.videoId) {
    window.open(`https://www.youtube.com/watch?v=${video.videoId}`, '_blank');
}
});

    results.appendChild(videoDiv);
}
}

    function showLoading() {
    loading.style.display = 'block';
}

    function hideLoading() {
    loading.style.display = 'none';
}

    function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

    function hideError() {
    errorDiv.style.display = 'none';
}

    function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


