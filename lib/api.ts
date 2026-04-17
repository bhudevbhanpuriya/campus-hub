const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const api = {
    get: async (url: string) => {
        const res = await fetch(`${BASE_URL}${url}`);
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'API request failed');
        }
        return data.data; // Return the data field from the response
    },

    post: async (url: string, body: any) => {
        const res = await fetch(`${BASE_URL}${url}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'API request failed');
        }
        return data.data;
    },

    put: async (url: string, body: any) => {
        const res = await fetch(`${BASE_URL}${url}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'API request failed');
        }
        return data.data;
    }
}