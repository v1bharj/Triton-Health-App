from supabase import create_client

SUPABASE_URL = "https://movtmnimvshutoblflmq.supabase.co"
SUPABASE_KEY = "sb_publishable_pSDb8V7ThqwI18FaFmdH6A_Lk2yl4Jw"

# Create two independent Supabase clients
user1_client = create_client(SUPABASE_URL, SUPABASE_KEY)
user2_client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Sign in as user 1
user1 = user1_client.auth.sign_in_anonymously()
user1_id = user1.user.id

# User 1 inserts a schedule event
event = {
    "user_id": user1_id,
    "title": "CSE 11",
    "event_type": "class",
    "day_of_week": 1,
    "start_time": "10:00:00",
    "end_time": "10:50:00",
    "location": "Center Hall"
}

user1_client.table("schedule_events").insert(event).execute()

print("User 1 inserted an event.")

# Sign in as user 2 using a separate client
user2 = user2_client.auth.sign_in_anonymously()

# User 2 tries to retrieve schedule events
user2_events = user2_client.table("schedule_events").select("*").execute()

print("User 2's schedule events:", user2_events.data)