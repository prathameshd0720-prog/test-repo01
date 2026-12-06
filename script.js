
import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
  getAuth,
  signInAnonymously
} from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDhMLgMJk9TBzSXddfbsL-5jfdL-wpfFco",
  authDomain: "fir-db3cf.firebaseapp.com",
  projectId: "fir-db3cf",
  storageBucket: "fir-db3cf.firebasestorage.app",
  messagingSenderId: "814554997919",
  appId: "1:814554997919:web:7d2b32753d8897aaf92eaa"
};

// CONNECT FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// WEBSITE ELEMENTS
const responseMessage =
  document.getElementById("responseMessage");

function showResponse(message) {
  if (responseMessage) {
    responseMessage.textContent = message;
  }
}

// OPERATION 1: HELLO
document.getElementById("helloButton")
  ?.addEventListener("click", () => {
    showResponse("Hello! Welcome to my website!");
  });

// OPERATION 2: ABOUT WEBSITE
document.getElementById("aboutButton")
  ?.addEventListener("click", () => {
    showResponse(
      "This website uses HTML, CSS, JavaScript and Firebase."
    );
  });

// OPERATION 3: CURRENT TIME
document.getElementById("timeButton")
  ?.addEventListener("click", () => {
    showResponse(
      "Current time: " + new Date().toLocaleString()
    );
  });

// FIREBASE AUTHENTICATION
const authReady = signInAnonymously(auth)
  .then(() => {
    showResponse("Firebase connected successfully!");
    console.log("Firebase connected!");
  })
  .catch((error) => {
    console.error("Authentication error:", error);
    showResponse("Firebase authentication failed.");
    throw error;
  });

// OPERATION 4: SAVE MESSAGE
document.getElementById("saveButton")
  ?.addEventListener("click", async () => {

    const input =
      document.getElementById("messageInput");

    const message = input.value.trim();

    if (!message) {
      alert("Please enter a message!");
      return;
    }

    if (message.length > 500) {
      alert("Message must be 500 characters or less.");
      return;
    }

    try {
      await authReady;

      await addDoc(collection(db, "messages"), {
        text: message,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });

      alert("Message saved successfully!");
      input.value = "";

    } catch (error) {
      console.error(error);
      alert("Unable to save message.");
    }
  });

// OPERATION 5: LOAD MESSAGES
document.getElementById("loadButton")
  ?.addEventListener("click", async () => {

    const messageList =
      document.getElementById("messageList");

    messageList.textContent = "Loading messages...";

    try {
      await authReady;

      const messagesQuery = query(
        collection(db, "messages"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(messagesQuery);

      messageList.replaceChildren();

      if (snapshot.empty) {
        messageList.textContent = "No messages found.";
        return;
      }

      snapshot.forEach((document) => {
        const item = document.createElement("p");

        item.textContent = document.data().text;

        messageList.appendChild(item);
      });

    } catch (error) {
      console.error(error);
      messageList.textContent = "Unable to load messages.";
    }
  });
