import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';

const ARTICLES = [
  {
    id: 1,
    title: '5 Best Low-Sugar Fruits for Diabetics',
    category: 'Nutrition',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300&auto=format&fit=crop',
    color: '#14b8a6',
    bg: '#ccfbf1'
  },
  {
    id: 2,
    title: 'How Daily Walks Lower Blood Sugar',
    category: 'Lifestyle',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop',
    color: '#d97706',
    bg: '#fef3c7'
  },
  {
    id: 3,
    title: 'Understanding the Glycemic Index',
    category: 'Diet',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=300&auto=format&fit=crop',
    color: '#4f46e5',
    bg: '#e0e7ff'
  },
  {
    id: 4,
    title: 'The Connection Between Sleep and Blood Sugar',
    category: 'Health',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=300&auto=format&fit=crop',
    color: '#db2777',
    bg: '#fce7f3'
  },
  {
    id: 5,
    title: 'Delicious Sugar-Free Dessert Recipes',
    category: 'Recipes',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=300&auto=format&fit=crop',
    color: '#ea580c',
    bg: '#ffedd5'
  },
  {
    id: 6,
    title: 'Managing Stress for Better Glucose Control',
    category: 'Wellness',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=300&auto=format&fit=crop',
    color: '#059669',
    bg: '#d1fae5'
  },
];

export default function HealthInsightsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Health Insights" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerText}>Explore the latest articles on blood sugar management, nutrition, and healthy living.</Text>
        
        <View style={styles.grid}>
          {ARTICLES.map((article) => (
            <TouchableOpacity 
              key={article.id} 
              style={styles.card} 
              activeOpacity={0.9}
              onPress={() => navigation.navigate('Article', { title: article.title })}
            >
              <Image source={{ uri: article.image }} style={styles.image} />
              <View style={styles.cardContent}>
                <View style={[styles.badge, { backgroundColor: article.bg }]}>
                  <Text style={[styles.badgeText, { color: article.color }]}>{article.category}</Text>
                </View>
                <Text style={styles.title} numberOfLines={2}>{article.title}</Text>
                <Text style={styles.time}>{article.readTime}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, paddingBottom: 40 },
  headerText: { fontSize: 14, color: '#64748b', lineHeight: 22, marginBottom: 24 },
  grid: { gap: 20 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  image: { width: '100%', height: 160, backgroundColor: '#f1f5f9' },
  cardContent: { padding: 20 },
  badge: { 
    alignSelf: 'flex-start', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 8, 
    marginBottom: 12 
  },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { fontSize: 15, fontWeight: '700', color: '#0f172a', lineHeight: 22, marginBottom: 12 },
  time: { fontSize: 12, fontWeight: '600', color: '#64748b' },
});
