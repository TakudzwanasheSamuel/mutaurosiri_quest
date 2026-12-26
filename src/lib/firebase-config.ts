/**
 * Firebase web settings. These are public by design: what people can read and
 * write is decided by firestore.rules, not by hiding them. The project
 * ("wezalapa") is shared with Nhaka Mutupo, so everything here lives under ROOT.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBCZUA7NnRbvLjLDT6kBE_e5PFRm99cguc',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'wezalapa.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'wezalapa',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:14191620868:web:45534c756ee25da70a9651',
};

export const ROOT = 'apps/mutaurosiri';

/** These accounts become admins the first time they sign in. Keep in step with owners() in firestore.rules. */
export const OWNERS = ['takudzwanashesamuel@gmail.com'];
