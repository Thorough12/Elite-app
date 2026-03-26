# settings.py
CRONJOBS = [
    # ('0 6 * * *', 'cronjobs.cronjobs.schedule_reminder'),  # Runs at 6 AM every day
    ('* * * * *', 'cronjobs.cronjobs.schedule_reminder'),  # Runs every minute
]
