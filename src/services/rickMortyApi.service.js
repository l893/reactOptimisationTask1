const API_BASE_URL = 'https://rickandmortyapi.com/api';

const CATEGORY_TO_API_RESOURCE = {
  characters: 'character',
  locations: 'location',
  episodes: 'episode',
};

function resolveApiResource(category) {
  return CATEGORY_TO_API_RESOURCE[category] ?? category;
}

async function fetchJson(url, { signal } = {}) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

export function fetchCategoryPage(category, page, { signal } = {}) {
  const apiResource = resolveApiResource(category);
  const url = `${API_BASE_URL}/${apiResource}?page=${page}`;

  return fetchJson(url, { signal });
}

export function fetchItemById(category, id, { signal } = {}) {
  const apiResource = resolveApiResource(category);
  const url = `${API_BASE_URL}/${apiResource}/${id}`;

  return fetchJson(url, { signal });
}
