// src/services/taskService.js
// Full CRUD + Realtime Snapshot Listener ke Firestore

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { scheduleDeadlineNotifications, cancelDeadlineNotifications } from './notificationService';

const COLLECTION = 'tasks';

// ── CREATE ──────────────────────────────────────────────────
export const createTask = async (userId, taskData) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION), {
      userId,
      title: taskData.title,
      description: taskData.description || '',
      category: taskData.category || 'Umum',
      priority: taskData.priority || 'normal', // 'low' | 'normal' | 'high'
      completed: false,
      dueDate: taskData.dueDate || null,
      date: taskData.date || null,
      time: taskData.time || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    // Jadwalkan notifikasi jika ada date dan time
    const newTask = {
      id: docRef.id,
      title: taskData.title,
      date: taskData.date,
      time: taskData.time,
      completed: false,
    };
    await scheduleDeadlineNotifications(newTask);

    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('createTask error:', error);
    return { success: false, error: error.message };
  }
};

// ── UPDATE ──────────────────────────────────────────────────
export const updateTask = async (taskId, updates) => {
  try {
    const taskRef = doc(db, COLLECTION, taskId);
    await updateDoc(taskRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    
    // Reschedule notifikasi
    if (updates.title || updates.date || updates.time || 'completed' in updates) {
       // Kita butuh data lengkap, jadi kita pass ID-nya saja, 
       // TAPI scheduleDeadlineNotifications butuh full object. 
       // Karena updateTask mungkin hanya berisi sebagian field, lebih aman menjadwalkan ulang 
       // dengan asumsi properti utama di-pass jika berubah, atau batal jika completed.
       if (updates.completed) {
         await cancelDeadlineNotifications(taskId);
       } else {
         // Jika update dari TaskModal, semua field title, date, time di-pass
         const updatedTaskForNotif = {
            id: taskId,
            ...updates
         };
         if (updatedTaskForNotif.date && updatedTaskForNotif.time) {
           await scheduleDeadlineNotifications(updatedTaskForNotif);
         }
       }
    }

    return { success: true };
  } catch (error) {
    console.error('updateTask error:', error);
    return { success: false, error: error.message };
  }
};

// Toggle complete/incomplete
export const toggleTaskComplete = async (taskId, currentStatus) => {
  return updateTask(taskId, { completed: !currentStatus });
};

// ── DELETE ──────────────────────────────────────────────────
export const deleteTask = async (taskId) => {
  try {
    await deleteDoc(doc(db, COLLECTION, taskId));
    await cancelDeadlineNotifications(taskId);
    return { success: true };
  } catch (error) {
    console.error('deleteTask error:', error);
    return { success: false, error: error.message };
  }
};

// ── READ (Realtime Snapshot) ─────────────────────────────────
// Return fungsi unsubscribe — panggil saat komponen unmount!
export const subscribeToTasks = (userId, onUpdate, onError) => {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId)
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore Timestamp ke JS Date
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      }));
      
      // Sort descending secara lokal untuk menghindari error missing index di Firestore
      tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      onUpdate(tasks);
    },
    (error) => {
      console.error('Snapshot error:', error);
      onError?.(error);
    }
  );

  return unsubscribe; // Kembalikan untuk cleanup di useEffect
};
