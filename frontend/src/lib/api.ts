const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchJson(endpoint: string, options?: RequestInit) {
    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });
        if (!res.ok) {
            let errorMessage = `API Error: ${res.status} ${res.statusText}`;
            try {
                const errorData = await res.json();
                if (errorData.message) {
                    errorMessage += ` - ${errorData.message}`;
                }
            } catch {
                // If response is not JSON, use the status text
            }
            throw new Error(`${errorMessage} (${endpoint})`);
        }
        return res.json();
    } catch (error) {
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error(`Cannot connect to API server at ${API_URL}. Make sure the backend is running.`);
        }
        throw error;
    }
}

export const api = {
    get: (endpoint: string) => fetchJson(endpoint),
    post: (endpoint: string, data: any) => fetchJson(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    put: (endpoint: string, data: any) => fetchJson(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
};
