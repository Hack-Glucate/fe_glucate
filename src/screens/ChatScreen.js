import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Bot } from 'lucide-react-native';

export default function ChatScreen() {
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} 
      style={styles.container}
    >
      <SafeAreaView style={styles.keyboardView} edges={['top', 'left', 'right']}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>AI Consultant</Text>
        </View>

        <ScrollView contentContainerStyle={styles.chatScroll} showsVerticalScrollIndicator={false}>
          
          {/* Bot Message */}
          <View style={styles.messageRow}>
            <View style={[styles.avatarCircle, { backgroundColor: '#ccfbf1' }]}>
              <Bot size={20} color="#14b8a6" />
            </View>
            <View style={[styles.bubble, styles.botBubble]}>
              <Text style={styles.botText}>Hello Alex! I noticed you had an Avocado Toast for breakfast. How are you feeling right now?</Text>
            </View>
          </View>

          {/* User Message */}
          <View style={[styles.messageRow, styles.messageRowReverse]}>
            <Image source={{ uri: 'https://i.pravatar.cc/150?img=11' }} style={styles.avatarImage} />
            <View style={[styles.bubble, styles.userBubble]}>
              <Text style={styles.userText}>I'm feeling a bit tired. Is that normal?</Text>
            </View>
          </View>

          {/* Bot Message */}
          <View style={styles.messageRow}>
            <View style={[styles.avatarCircle, { backgroundColor: '#ccfbf1' }]}>
              <Bot size={20} color="#14b8a6" />
            </View>
            <View style={[styles.bubble, styles.botBubble]}>
              <Text style={styles.botText}>Yes, avocado toast has healthy fats, but if you paired it with something sugary, it might cause a slight energy crash. Try drinking a glass of water.</Text>
            </View>
          </View>

        </ScrollView>

        <View style={styles.inputArea}>
          <TextInput 
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor="#94a3b8"
          />
          <TouchableOpacity style={styles.sendButton}>
            <Send size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  keyboardView: { flex: 1 },
  header: { paddingVertical: 16, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  chatScroll: { padding: 24, gap: 20, paddingBottom: 40 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  messageRowReverse: { flexDirection: 'row-reverse' },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: 36, height: 36, borderRadius: 18 },
  bubble: { padding: 16, maxWidth: '80%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 8, elevation: 1 },
  botBubble: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomRightRadius: 16, borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: '#14b8a6', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomRightRadius: 4, borderBottomLeftRadius: 16 },
  botText: { fontSize: 14, color: '#0f172a', lineHeight: 22, fontWeight: '500' },
  userText: { fontSize: 14, color: '#ffffff', lineHeight: 22, fontWeight: '500' },
  inputArea: { flexDirection: 'row', padding: 16, paddingHorizontal: 24, backgroundColor: '#ffffff', borderTopWidth: 1, borderTopColor: '#e2e8f0', alignItems: 'center', gap: 12 },
  textInput: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 24, paddingVertical: 12, paddingHorizontal: 20, fontSize: 15, color: '#0f172a' },
  sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#14b8a6', alignItems: 'center', justifyContent: 'center' },
});
