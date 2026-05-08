// src/components/TaskCard.js
// Card task bergaya Persona 5 — diagonal border, bold font, red accent

import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, PRIORITY, P5_SHADOW } from '../utils/theme';
import { toggleTaskComplete, deleteTask } from '../services/taskService';

const TaskCard = ({ task, onEdit }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const priorityData = PRIORITY[task.priority] || PRIORITY.normal;
  const categoryColor = COLORS.categories[task.category] || COLORS.textMuted;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 30,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const handleToggle = async () => {
    await toggleTaskComplete(task.id, task.completed);
  };

  const handleDelete = () => {
    Alert.alert(
      'HAPUS TASK',
      `Yakin ingin menghapus "${task.title}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteTask(task.id);
          },
        },
      ]
    );
  };

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale: scaleAnim }] }]}>
      {/* Garis merah kiri khas P5 */}
      <View
        style={[
          styles.leftAccent,
          { backgroundColor: task.completed ? COLORS.textMuted : categoryColor },
        ]}
      />

      <TouchableOpacity
        style={[styles.card, task.completed && styles.cardCompleted]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handleToggle}
        activeOpacity={1}
      >
        {/* ── Row atas: checkbox + judul + priority ── */}
        <View style={styles.topRow}>
          {/* Checkbox gaya P5 */}
          <TouchableOpacity style={styles.checkboxArea} onPress={handleToggle}>
            <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
              {task.completed && (
                <Ionicons name="checkmark" size={14} color={COLORS.black} />
              )}
            </View>
          </TouchableOpacity>

          {/* Judul task */}
          <Text
            style={[styles.title, task.completed && styles.titleDone]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {/* Priority badge */}
          <View style={[styles.priorityBadge, { borderColor: priorityData.color }]}>
            <Text style={[styles.priorityText, { color: priorityData.color }]}>
              {priorityData.label}
            </Text>
          </View>
        </View>

        {/* ── Deskripsi (opsional) ── */}
        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}

        {/* ── Row bawah: kategori + aksi ── */}
        <View style={styles.bottomRow}>
          {/* Category badge */}
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '22' }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {task.category}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(task)}>
              <Ionicons name="pencil" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={16} color={COLORS.red} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 5,
    ...P5_SHADOW,
  },
  leftAccent: {
    width: 4,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderColor: '#2A2A2A',
  },
  cardCompleted: {
    opacity: 0.55,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkboxArea: {
    paddingTop: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '3deg' }],
  },
  checkboxDone: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  priorityBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    transform: [{ rotate: '-1deg' }],
  },
  priorityText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginLeft: 30,
    lineHeight: 17,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginLeft: 30,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 4,
  },
});

export default TaskCard;
