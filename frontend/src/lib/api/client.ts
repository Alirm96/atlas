type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  method: HttpMethod;
  headers: Record<string, string>;
  body?: string;
}

async function request<T>(endpoint: string, options: RequestOptions): Promise<T> {
  const response = await fetch(`/api${endpoint}`, options);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const apiClient = {
  get: <T>(endpoint: string): Promise<T> => {
    return request<T>(endpoint, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
  },

  post: <T>(endpoint: string, data: unknown): Promise<T> => {
    return request<T>(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  put: <T>(endpoint: string, data: unknown): Promise<T> => {
    return request<T>(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  delete: <T>(endpoint: string): Promise<T> => {
    return request<T>(endpoint, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
