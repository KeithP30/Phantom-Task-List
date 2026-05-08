import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Setup notification handler agar notifikasi muncul meskipun aplikasi sedang aktif (foreground)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const scheduleDeadlineNotifications = async (todo) => {
  if (!todo.date || !todo.time || todo.isCompleted || todo.completed) return;

  const [year, month, day] = todo.date.split('-').map(Number);
  const [hour, minute] = todo.time.split(':').map(Number);
  const deadline = new Date(year, month - 1, day, hour, minute);

  const now = new Date();

  // Cancel existing notifications for this todo first
  await cancelDeadlineNotifications(todo.id);

  const reminders = [
    {
      offsetMs: 5 * 60 * 60 * 1000, // H-5 jam
      body: `Task "${todo.title}" akan mencapai deadline 5 jam lagi, cepat kerjakan ya (..◜ᴗ◝..)`
    },
    {
      offsetMs: 3 * 60 * 60 * 1000, // H-3 jam
      body: `Task kamu yang "${todo.title}" akan segera mencapai deadline nih, jangan lupa ya ദ്ദി(˵ •̀ ᴗ - ˵ ) ✧`
    },
    {
      offsetMs: 1 * 60 * 60 * 1000, // H-1 jam
      body: `Task kamu "${todo.title}" beneran udah mepet deadline banget nih, cepat kerjakan yaa ( ദ്ദി ˙ᗜ˙ )`
    },
    {
      offsetMs: 30 * 60 * 1000, // H-30 menit
      body: `Huft..., ini warning terakhir, cepet kerjain "${todo.title}" dah  (ᵕ—ᴗ—)`
    },
  ];

  for (const reminder of reminders) {
    const triggerTime = new Date(deadline.getTime() - reminder.offsetMs);
    if (triggerTime <= now) continue; // skip if trigger time already passed

    await Notifications.scheduleNotificationAsync({
      identifier: `${todo.id}_${reminder.offsetMs}`,
      content: {
        title: '⏰ Deadline Reminder',
        body: reminder.body,
        vibrate: [0, 250, 250, 250],
      },
      trigger: {
        date: triggerTime,
        channelId: 'deadline-reminders',
      },
    });
  }
};

export const cancelDeadlineNotifications = async (todoId) => {
  const offsets = [
    5 * 60 * 60 * 1000,
    3 * 60 * 60 * 1000,
    1 * 60 * 60 * 1000,
    30 * 60 * 1000,
  ];
  for (const offset of offsets) {
    await Notifications.cancelScheduledNotificationAsync(`${todoId}_${offset}`);
  }
};

if (Platform.OS === 'android') {
  Notifications.setNotificationChannelAsync('deadline-reminders', {
    name: 'Deadline Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    sound: true,
  });
}