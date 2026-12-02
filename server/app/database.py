import pymongo
from app.config import settings

# Initialize PyMongo client
client = pymongo.MongoClient(settings.MONGODB_URI)
db = client.get_default_database()

# Define collections
users_col = db["users"]
medicines_col = db["medicines"]
reminders_col = db["reminders"]
logs_col = db["medicine_logs"]
family_col = db["family_members"]
emergency_col = db["emergency_contacts"]
notifications_col = db["notifications"]
chat_col = db["chat_messages"]
reports_col = db["reports"]

# Create indexes for user ownership lookup optimization
def init_db():
    try:
        # Create indexes on userId field
        medicines_col.create_index("userId")
        reminders_col.create_index("userId")
        logs_col.create_index("userId")
        family_col.create_index("userId")
        emergency_col.create_index("userId")
        notifications_col.create_index("userId")
        chat_col.create_index("userId")
        reports_col.create_index("userId")
        
        # User unique email index
        users_col.create_index("email", unique=True)
        print("MongoDB indexes created successfully.")
    except Exception as e:
        print(f"Error initializing MongoDB indexes: {e}")

# Run DB index initialization
init_db()
