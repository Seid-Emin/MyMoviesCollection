// Minimal axios.get replacement built on fetch: resolves to { data, status }
// and rejects on network errors and non-2xx responses.
export const getJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`Request failed with status code ${response.status}`);
    error.response = response;
    throw error;
  }
  return { data: await response.json(), status: response.status };
};
