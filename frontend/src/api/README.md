Client configuration for Axios.

- Use `setAuthToken(token)` to attach Bearer token to requests.
- The default base URL uses Expo Constants extra.apiUrl if provided, otherwise `http://localhost:3000`.

For Android emulator (use `http://10.0.2.2:3000`), configure `extra.apiUrl` in app.json or replace baseURL.
