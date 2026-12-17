// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);

        if (!response.ok) {
            // The error answer might not be JSON, so fall back to a general message
            const body = await response.json().catch(() => null);
            throw new Error(body?.error || "Something went wrong");
        }

        // 204 means "it worked, and there is no body to read"
        if (response.status === 204) return null;
        return response.json();
    }

    return {
        getFabric: () => request("/api/fabrics"),
        addFabric: (data) =>
            request("/api/fabrics", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }),
        removeFabric: (id) => request("/api/fabrics/" + id, { method: "DELETE" }),
    };
}
