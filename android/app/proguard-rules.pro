# Preserva entidades e DAOs do Room
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class *
-dontwarn androidx.room.paging.**

# Preserva WorkManager Worker
-keep class br.com.agendapro.ai.notifications.ReminderWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
