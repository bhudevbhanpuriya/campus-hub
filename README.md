## AI-Powered Campus Events and Clubs Hub with Discussion Threads

### Google sign-in

Create a **Web application** OAuth client in [Google Auth Platform](https://console.cloud.google.com/auth/clients). Configure the consent screen and, if the app is in Testing mode, add the Google accounts that will test sign-in.

Add `http://localhost:3000/api/auth/google/callback` as an authorized redirect URI for local development. Set these values in `.env.local` alongside the app's MongoDB configuration.

```dotenv
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

Run `npm install` and `npm run dev`. For deployment, register the HTTPS callback URL for the deployed origin and set the same URL in `GOOGLE_REDIRECT_URI`.

New users can choose **Sign in with Google** on either auth page. Existing CampusHub users can sign in with their password, then choose **Connect Google account** on their dashboard using a Google account with the same email.
