import { useEffect, useRef, useState } from "react";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";
import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp,
    deleteDoc,
    doc,
    setDoc,
    updateDoc,
    increment,
} from "firebase/firestore";

import "./chat.css";

function Chat() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [darkMode, setDarkMode] = useState(false);
    const [sending, setSending] = useState(false);
    const [users, setUsers] = useState({});
    const [typingUsers, setTypingUsers] = useState({});

    const bottomRef = useRef(null);


    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, "typing"),
            (snapshot) => {
                const data = {};

                snapshot.forEach((doc) => {
                    data[doc.id] = doc.data();
                });

                setTypingUsers(data);
            }
        );

        return unsubscribe;
    }, []);

    useEffect(() => {
        const savedMode =
            localStorage.getItem("darkMode");

        if (savedMode) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setDarkMode(
                JSON.parse(savedMode)
            );
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(
            "darkMode",
            JSON.stringify(darkMode)
        );
    }, [darkMode]);

    useEffect(() => {
        const q = query(
            collection(db, "messages"),
            orderBy("createdAt")
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const allMessages =
                    snapshot.docs.map((doc) => ({
                        id: doc.id,
                        ...doc.data(),
                    }));

                setMessages(allMessages);
            }
        );

        return unsubscribe;
    }, []);
    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, "users"),
            (snapshot) => {
                const userMap = {};

                snapshot.docs.forEach((doc) => {
                    userMap[doc.data().email] =
                        doc.data();
                });

                setUsers(userMap);
            }
        );

        return unsubscribe;
    }, []);
    useEffect(() => {
        const setOnline = async () => {
            if (!auth.currentUser) return;

            try {
                await updateDoc(
                    doc(
                        db,
                        "users",
                        auth.currentUser.uid
                    ),
                    {
                        online: true,
                    }
                );
            } catch (error) {
                console.error(error);
            }
        };

        setOnline();
    }, []);
    useEffect(() => {
        const setOffline = async () => {
            if (auth.currentUser) {
                try {
                    await updateDoc(
                        doc(
                            db,
                            "users",
                            auth.currentUser.uid
                        ),
                        {
                            online: false,
                            lastSeen: serverTimestamp(),
                        }
                    );
                } catch (err) {
                    console.error(err);
                }
            }
        };

        window.addEventListener(
            "beforeunload",
            setOffline
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                setOffline
            );
        };
    }, []);
    useEffect(() => {
        if (!auth.currentUser) return;

        const interval = setInterval(async () => {
            try {
                await updateDoc(
                    doc(db, "users", auth.currentUser.uid),
                    {
                        lastActive: serverTimestamp(),
                    }
                );
            } catch (err) {
                console.error(err);
            }
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);
    const handleLogout = async () => {
        try {
            await deleteDoc(
                doc(
                    db,
                    "typing",
                    auth.currentUser.uid
                )
            );

            await updateDoc(
                doc(
                    db,
                    "users",
                    auth.currentUser.uid
                ),
                {
                    online: false,
                    lastSeen: serverTimestamp(),
                }
            );

            await signOut(auth);

        } catch (error) {
            console.error(error);
        }
    };

    const handleTyping = async (value) => {
        setMessage(value);

        if (!auth.currentUser) return;

        if (value.trim()) {
            await setDoc(
                doc(
                    db,
                    "typing",
                    auth.currentUser.uid
                ),
                {
                    name:
                        auth.currentUser.displayName ||
                        auth.currentUser.email.split("@")[0]
                }
            );
        } else {
            await deleteDoc(
                doc(
                    db,
                    "typing",
                    auth.currentUser.uid
                )
            );
        }
    };

    const sendMessage = async () => {
        if (!message.trim() || sending)
            return;

        try {
            setSending(true);

            await addDoc(
                collection(db, "messages"),
                {
                    text: message,

                    email:
                        auth.currentUser?.email,

                    name:
                        auth.currentUser
                            ?.displayName ||
                        auth.currentUser?.email?.split(
                            "@"
                        )[0],

                    photo:
                        auth.currentUser
                            ?.photoURL || "",

                    createdAt:
                        serverTimestamp(),
                }
            );
            await deleteDoc(
                doc(
                    db,
                    "typing",
                    auth.currentUser.uid
                )
            );

            setMessage("");
        } catch (error) {
            console.error(error);
        } finally {
            setSending(false);
        }
    };


    const deleteMessage = async (id) => {
        try {
            await deleteDoc(
                doc(db, "messages", id)
            );
        } catch (error) {
            console.error(error);
        }
    };
    const addReaction = async (
        messageId,
        emoji
    ) => {
        try {
            await updateDoc(
                doc(
                    db,
                    "messages",
                    messageId
                ),
                {
                    [`reactions.${emoji}`]:
                        increment(1),
                }
            );
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div
            className={`chat-container ${darkMode ? "dark" : ""
                }`}
        >

            <div className="chat-header">
                <div className="header-user">
                    {auth.currentUser?.photoURL ? (
                        <img
                            src={
                                auth.currentUser
                                    .photoURL
                            }
                            alt="profile"
                            className="header-avatar"
                        />
                    ) : (
                        <div className="avatar">
                            {auth.currentUser?.email
                                ?.charAt(0)
                                .toUpperCase()}
                        </div>
                    )}

                    <div>
                        <h2>💬 Chatkaro </h2>

                        <small>
                            {auth.currentUser
                                ?.displayName ||
                                auth.currentUser
                                    ?.email}
                        </small>
                        <br></br>
                        <small className="online-status">
                            🟢 Online
                        </small>
                    </div>
                </div>

                <div className="header-actions">
                    <button
                        className="theme-btn"
                        onClick={() =>
                            setDarkMode(!darkMode)
                        }
                    >
                        {darkMode
                            ? "☀️ Light"
                            : "🌙 Dark"}
                    </button>

                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="messages">
                {messages.map((msg) => {
                    const isMe =
                        msg.email ===
                        auth.currentUser?.email;

                    const avatar =
                        msg.email
                            ?.charAt(0)
                            .toUpperCase() || "?";

                    const displayName =
                        msg.name ||
                        msg.email?.split("@")[0] ||
                        "User";

                    const senderUser =
                        users[msg.email];
                    const isOnline =
                        senderUser?.lastActive?.seconds &&
                        (new Date().getTime() -
                            senderUser.lastActive.seconds * 1000) <
                        60000;
                    return (
                        <div
                            key={msg.id}
                            className={`message ${isMe
                                ? "my-message"
                                : "other-message"
                                }`}
                        >

                            {!isMe &&
                                (msg.photo ? (
                                    <img
                                        src={msg.photo}
                                        alt="profile"
                                        className="avatar-img"
                                    />
                                ) : (
                                    <div className="avatar">
                                        {avatar}
                                    </div>
                                ))}

                            <div className="message-content">
                                <div className="sender">
                                    {displayName}

                                    {!isMe && (
                                        <>
                                            {isOnline ? (
                                                <span className="online-text">
                                                    🟢 Online
                                                </span>
                                            ) : (
                                                <span className="offline-text">
                                                    ⚫ Last seen{" "}
                                                    {senderUser?.lastSeen?.seconds
                                                        ? new Date(
                                                            senderUser.lastSeen.seconds * 1000
                                                        ).toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                        })
                                                        : "recently"}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </div>

                                <div className="bubble">
                                    {isMe && (
                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                deleteMessage(msg.id)
                                            }
                                        >
                                            🗑
                                        </button>
                                    )}

                                    <div className="message-text">
                                        {msg.text}
                                    </div>

                                    <div className="reaction-picker">
                                        <button
                                            onClick={() =>
                                                addReaction(msg.id, "👍")
                                            }
                                        >
                                            👍
                                        </button>

                                        <button
                                            onClick={() =>
                                                addReaction(msg.id, "❤️")
                                            }
                                        >
                                            ❤️
                                        </button>

                                        <button
                                            onClick={() =>
                                                addReaction(msg.id, "😂")
                                            }
                                        >
                                            😂
                                        </button>

                                        <button
                                            onClick={() =>
                                                addReaction(msg.id, "🔥")
                                            }
                                        >
                                            🔥
                                        </button>
                                    </div>

                                    {msg.reactions && (
                                        <div className="reactions">
                                            {Object.entries(
                                                msg.reactions
                                            ).map(([emoji, count]) => (
                                                <span
                                                    key={emoji}
                                                    className="reaction"
                                                >
                                                    {emoji} {count}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <small className="time">
                                        {msg.createdAt?.seconds
                                            ? new Date(
                                                msg.createdAt.seconds * 1000
                                            ).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })
                                            : ""}
                                    </small>
                                </div>
                            </div>

                            {isMe &&
                                (msg.photo ? (
                                    <img
                                        src={msg.photo}
                                        alt="profile"
                                        className="avatar-img"
                                    />
                                ) : (
                                    <div className="avatar">
                                        {avatar}
                                    </div>
                                ))}
                        </div>
                    );
                })}

                <div ref={bottomRef}></div>
            </div>
            <div className="typing-container">
                {Object.entries(typingUsers)
                    .filter(
                        ([uid]) =>
                            uid !== auth.currentUser.uid
                    )
                    .map(([uid, user]) => (
                        <div
                            key={uid}
                            className="typing-text"
                        >
                            {user.name} is typing...
                        </div>
                    ))}
            </div>
            <div className="input-area">
                <input
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) =>
                        handleTyping(
                            e.target.value
                        )
                    }
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            sendMessage();
                        }
                    }}
                />

                <button
                    onClick={sendMessage}
                    disabled={sending}
                >
                    {sending
                        ? "Sending..."
                        : "Send"}
                </button>
            </div>
        </div>
    );
}

export default Chat;