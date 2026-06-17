import { useState } from "react";
import app, { googleProvider } from "./firebase";
import {
    getAuth,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from "firebase/auth";
import {
    doc,
    setDoc
} from "firebase/firestore";
import { db } from "./firebase";
import "./login.css";

const auth = getAuth(app);

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const signup = async () => {
        try {
            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            await setDoc(
                doc(
                    db,
                    "users",
                    userCredential.user.uid
                ),
                {
                    uid:
                        userCredential.user.uid,

                    email:
                        userCredential.user.email,

                    name:
                        userCredential.user.email.split("@")[0],

                    photo: "",

                    online: true,
                }
            );
        } catch (error) {
            alert(error.message);
        }
    };

    const login = async () => {
        try {
            const userCredential =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            await setDoc(
                doc(db, "users", userCredential.user.uid),
                {
                    online: true,
                },
                { merge: true }
            );

            alert("Login Successful!");
        } catch (error) {
            alert(error.message);
        }
    };

    const googleLogin = async () => {
        try {
            const result = await signInWithPopup(
                auth,
                googleProvider
            );
            await setDoc(
                doc(
                    db,
                    "users",
                    result.user.uid
                ),
                {
                    uid: result.user.uid,
                    email: result.user.email,
                    name:
                        result.user.displayName,

                    photo:
                        result.user.photoURL,

                    online: true,
                },
                {
                    merge: true,
                }
            );
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1 className="login-title">
                    💬 Firebase Chat
                </h1>

                <p className="login-subtitle">
                    Real-time messaging with Firebase
                </p>

                <input
                    className="login-input"
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                />

                <input
                    className="login-input"
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
                />

                <button
                    className="login-btn login-btn-login"
                    onClick={login}
                >
                    Login
                </button>

                <button
                    className="login-btn login-btn-signup"
                    onClick={signup}
                >
                    Create Account
                </button>

                <div className="divider">
                    <span>OR</span>
                </div>

                <button
                    className="google-btn"
                    onClick={googleLogin}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 48 48"
                    >
                        <path
                            fill="#FFC107"
                            d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.221 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                        />
                        <path
                            fill="#FF3D00"
                            d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"
                        />
                        <path
                            fill="#4CAF50"
                            d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.146 35.091 26.677 36 24 36c-5.2 0-9.62-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                        />
                        <path
                            fill="#1976D2"
                            d="M43.611 20.083H42V20H24v8h11.303c-1.125 3.201-3.478 5.699-6.084 7.57l.003-.002 6.19 5.238C34.971 40.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                        />
                    </svg>

                    <span>Sign in with Google</span>
                </button>

                <div className="login-footer">
                    Built with React + Firebase 🚀
                </div>
            </div>
        </div>
    );
}

export default Login;