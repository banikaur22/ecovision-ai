// Firebase — gracefully handles missing config in demo mode

let auth, db, storage, googleProvider
let signInWithGoogle = async () => { throw new Error('Firebase not configured') }
let signOutUser      = async () => {}

try {
  const { initializeApp }                                    = await import('firebase/app')
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut } = await import('firebase/auth')
  const { getFirestore }                                     = await import('firebase/firestore')
  const { getStorage }                                       = await import('firebase/storage')

  const firebaseConfig = {
    apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  }

  // Only init if we have a real API key (not the demo placeholder)
  if (firebaseConfig.apiKey && firebaseConfig.apiKey !== 'demo-key') {
    const app = initializeApp(firebaseConfig)
    auth     = getAuth(app)
    db       = getFirestore(app)
    storage  = getStorage(app)

    googleProvider = new GoogleAuthProvider()
    googleProvider.addScope('profile')
    googleProvider.addScope('email')

    signInWithGoogle = () => signInWithPopup(auth, googleProvider)
    signOutUser      = () => signOut(auth)
  }
} catch (err) {
  console.warn('Firebase init skipped (demo mode):', err.message)
}

export { auth, db, storage, googleProvider, signInWithGoogle, signOutUser }
