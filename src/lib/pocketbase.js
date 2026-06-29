import PocketBase from 'pocketbase'

// This reads the URL from your .env file
// Falls back to localhost if the env variable isn't set
const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'http://127.0.0.1:8090')

export default pb