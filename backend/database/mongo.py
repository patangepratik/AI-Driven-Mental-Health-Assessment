import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

def get_db():
    """
    Returns a connection to the MongoDB Atlas database.
    Configuration is pulled from the MONGODB_URI environment variable.
    """
    uri = os.getenv("MONGODB_URI")
    if not uri:
        print("⚠️ MONGODB_URI not found in environment. Defaulting to localhost.")
        uri = "mongodb://localhost:27017/mindguard"
    
    client = MongoClient(uri)
    db = client.get_database() # Uses the database name from the URI or default
    return db

# Example usage for routes:
# db = get_db()
# users_collection = db.users
