import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";

import Login from "./Login";
import Chat from "./Chat";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <div>
      {user ? <Chat /> : <Login />}
    </div>
  );
}

export default App;