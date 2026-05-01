from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pickle
import json
import random

# Load model and vectorizer
model = pickle.load(open("model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

# Load intents
with open("intents.json", "r") as file:
    intents = json.load(file)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request body format
class Message(BaseModel):
    text: str


@app.get("/")
def home():
    return {"message": "AI Chatbot API is running"}


@app.post("/chat")
def chat(msg: Message):
    text_vector = vectorizer.transform([msg.text])

    # get probabilities instead of just prediction
    probs = model.predict_proba(text_vector)[0]
    max_prob = max(probs)

    prediction = model.classes_[probs.argmax()]

    # confidence check
    if max_prob < 0.2:
        return {"response": "Sorry, I didn’t understand that. Can you rephrase?"}

    for intent in intents["intents"]:
        if intent["tag"] == prediction:
            return {"response": random.choice(intent["responses"])}

    return {"response": "Sorry, I didn’t understand that."}