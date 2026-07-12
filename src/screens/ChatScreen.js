import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Bot, Plus, MessageCircle, Clipboard, Search, Activity, RotateCcw, ChevronLeft } from 'lucide-react-native';

const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animateDot = (dot, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 300, useNativeDriver: true }),
          Animated.delay(600 - delay) // balance the timing loop
        ])
      );
    };
    animateDot(dot1, 0).start();
    animateDot(dot2, 200).start();
    animateDot(dot3, 400).start();
  }, [dot1, dot2, dot3]);

  const getStyle = (dot) => ({
    opacity: dot,
    transform: [{ translateY: dot.interpolate({ inputRange: [0.3, 1], outputRange: [0, -3] }) }]
  });

  return (
    <View style={styles.typingContainer}>
      <Animated.View style={[styles.typingDot, getStyle(dot1)]} />
      <Animated.View style={[styles.typingDot, getStyle(dot2)]} />
      <Animated.View style={[styles.typingDot, getStyle(dot3)]} />
    </View>
  );
};

export default function ChatScreen({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef(null);

  const suggestions = [
    { text: "Healthy diet tips", icon: <Activity size={14} color="#14b8a6" /> },
    { text: "View today's recommendations", icon: <Clipboard size={14} color="#14b8a6" /> },
    { text: "Find low-sugar recipes", icon: <Search size={14} color="#14b8a6" /> }
  ];

  const resetChat = () => {
    setMessages([]);
    setInputText('');
    setIsTyping(false);
  };

  const sendMessage = (text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now().toString(), text, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);
    
    // Simulate network delay for AI response
    setTimeout(() => {
      const botResponses = [
        "That's a great question! Maintaining a balanced diet is key.",
        "Based on your profile, it's perfectly normal. Make sure to stay hydrated.",
        "A medium banana has about 27g of carbs and 14g of sugar.",
        "It looks like your sugar levels are stable. Keep up the good work!"
      ];
      const botMsg = { id: (Date.now() + 1).toString(), text: botResponses[Math.floor(Math.random() * botResponses.length)], sender: 'bot' };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 2500);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} 
      style={styles.container}
    >
      <SafeAreaView style={styles.keyboardView} edges={['top', 'left', 'right']}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Chat with AI</Text>
        </View>

        <ScrollView 
          ref={scrollViewRef}
          contentContainerStyle={[styles.chatScroll, messages.length === 0 && { flexGrow: 1, justifyContent: 'center' }]} 
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 ? (
            // Welcome State
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeTitle}>Welcome</Text>
              <Text style={styles.welcomeSubtitle}>Hi, I'm your AI Consultant!</Text>
              
              <View style={styles.logoCircle}>
                <Image 
                  source={require('../../assets/images/logo-mark.png')} 
                  style={styles.welcomeLogo} 
                  resizeMode="contain" 
                />
              </View>
            </View>
          ) : (
            // Chat Messages
            messages.map((msg) => (
              <View key={msg.id} style={[styles.messageRow, msg.sender === 'user' && styles.messageRowReverse]}>
                {msg.sender === 'bot' ? (
                  <View style={[styles.avatarCircle, { backgroundColor: '#ccfbf1' }]}>
                    <Image source={require('../../assets/images/logo-mark.png')} style={{width: 20, height: 20}} resizeMode="contain" />
                  </View>
                ) : (
                  <Image source={{ uri: 'https://i.pravatar.cc/150?img=11' }} style={styles.avatarImage} />
                )}
                
                <View style={[styles.bubble, msg.sender === 'bot' ? styles.botBubble : styles.userBubble]}>
                  <Text style={msg.sender === 'bot' ? styles.botText : styles.userText}>{msg.text}</Text>
                </View>
              </View>
            ))
          )}

          {isTyping && (
            <View style={styles.messageRow}>
              <View style={[styles.avatarCircle, { backgroundColor: '#ccfbf1' }]}>
                <Image source={require('../../assets/images/logo-mark.png')} style={{width: 20, height: 20}} resizeMode="contain" />
              </View>
              <View style={[styles.bubble, styles.botBubble, { paddingVertical: 18, paddingHorizontal: 20 }]}>
                <TypingIndicator />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomSection}>
          {/* Suggestion Chips */}
          <View style={styles.suggestionsContainer}>
            {suggestions.map((s, idx) => (
              <TouchableOpacity key={idx} style={styles.suggestionChip} onPress={() => sendMessage(s.text)}>
                {s.icon}
                <Text style={styles.suggestionText}>{s.text}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Input Area */}
          <View style={styles.inputArea}>
            <TouchableOpacity style={styles.attachButton}>
              <Plus size={24} color="#64748b" />
            </TouchableOpacity>
            
            <TextInput 
              style={styles.textInput}
              placeholder="Type here..."
              placeholderTextColor="#94a3b8"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => sendMessage(inputText)}
            />
            
            <TouchableOpacity 
              style={[styles.sendButton, !inputText.trim() && { backgroundColor: '#cbd5e1' }]} 
              onPress={() => sendMessage(inputText)}
              disabled={!inputText.trim()}
            >
              <Send size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>

      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  keyboardView: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16, backgroundColor: '#f8fafc', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#0f172a', letterSpacing: -0.4 },
  
  chatScroll: { padding: 24, gap: 20, paddingBottom: 20 },
  
  // Welcome State
  welcomeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 40,
  },
  logoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#ccfbf1', // Glucate's teal accent base color
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  welcomeLogo: {
    width: 90,
    height: 90,
  },
  
  // Chat bubbles
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  messageRowReverse: { flexDirection: 'row-reverse' },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: 36, height: 36, borderRadius: 18 },
  bubble: { padding: 16, maxWidth: '80%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 8, elevation: 1 },
  botBubble: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomRightRadius: 16, borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: '#14b8a6', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomRightRadius: 4, borderBottomLeftRadius: 16 },
  botText: { fontSize: 14, color: '#0f172a', lineHeight: 22, fontWeight: '500' },
  userText: { fontSize: 14, color: '#ffffff', lineHeight: 22, fontWeight: '500' },
  
  // Typing Indicator
  typingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 10 },
  typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#94a3b8' },
  
  bottomSection: { backgroundColor: 'transparent' },
  
  // Suggestions
  suggestionsContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingHorizontal: 16, 
    paddingTop: 16,
    paddingBottom: 8,
    gap: 8 
  },
  suggestionChip: { 
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    backgroundColor: '#f0fdfa', // Teal 50
    borderRadius: 24, 
    borderWidth: 1, 
    borderColor: '#ccfbf1' // Teal 100
  },
  suggestionText: { fontSize: 13, fontWeight: '600', color: '#0f766e' }, // Teal 700
  
  // Input Area
  inputArea: { flexDirection: 'row', padding: 12, paddingHorizontal: 16, alignItems: 'center', gap: 12, paddingBottom: Platform.OS === 'ios' ? 24 : 16 },
  attachButton: { padding: 4 },
  textInput: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 24, paddingVertical: 12, paddingHorizontal: 20, fontSize: 15, color: '#0f172a', maxHeight: 100 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#14b8a6', alignItems: 'center', justifyContent: 'center' },
});
