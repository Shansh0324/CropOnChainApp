import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ConfettiCannon from 'react-native-confetti-cannon';

type SuccessModalProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  txHash?: string;
};

const { width } = Dimensions.get('window');

export const SuccessModal = ({ visible, onClose, title = "Success", message, txHash }: SuccessModalProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {visible && (
          <ConfettiCannon
            count={200}
            origin={{ x: width / 2, y: -20 }}
            fadeOut={true}
            fallSpeed={3000}
          />
        )}
        <View style={styles.modalContainer}>
          <View style={styles.dragHandle} />
          
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-circle" size={64} color="#22C55E" />
          </View>
          
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          
          {txHash && (
            <View style={styles.txContainer}>
              <Text style={styles.txLabel}>Transaction Hash</Text>
              <Text style={styles.txHash} numberOfLines={1} ellipsizeMode="middle">
                {txHash}
              </Text>
            </View>
          )}
          
          <TouchableOpacity style={styles.button} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#161616',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginBottom: 20,
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontFamily: 'MonaSans-Bold',
    marginBottom: 8,
  },
  message: {
    color: '#AAA',
    fontSize: 16,
    fontFamily: 'MonaSans-Medium',
    textAlign: 'center',
    marginBottom: 24,
  },
  txContainer: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    marginBottom: 24,
  },
  txLabel: {
    color: '#888',
    fontSize: 12,
    fontFamily: 'MonaSans-Medium',
    marginBottom: 4,
  },
  txHash: {
    color: '#E9D5FF',
    fontSize: 14,
    fontFamily: 'MonaSans-Medium',
  },
  button: {
    backgroundColor: '#FF5A1F',
    borderRadius: 24,
    height: 56,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'MonaSans-Bold',
  },
});
