import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExternalLink } from 'lucide-react-native';
import Header from '../components/Header';

const ARTICLE_DATA = {
  '5 Best Low-Sugar Fruits for Diabetics': {
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300&auto=format&fit=crop',
    content: "When you have diabetes, managing your blood sugar is a top priority. But that doesn't mean you have to give up fruit entirely! Many fruits are packed with vitamins, minerals, and fiber, making them an excellent addition to a balanced diet.\n\nHere are 5 of the best low-sugar fruits:\n\n1. Berries: Strawberries, blueberries, and raspberries are incredibly low in sugar and high in fiber and antioxidants.\n\n2. Peaches: A medium peach contains only about 13 grams of sugar. They are delicious and a great source of vitamins A and C.\n\n3. Apples: The old saying holds true! Apples are high in fiber, especially if you eat the skin, which helps slow down sugar absorption.\n\n4. Grapefruit: Half a medium grapefruit has only about 8 grams of sugar. (Note: check with your doctor if you take certain medications).\n\n5. Avocados: Yes, avocado is a fruit! It is naturally low in sugar and high in healthy fats, which are perfect for maintaining steady glucose levels."
  },
  'How Daily Walks Lower Blood Sugar': {
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop',
    content: "Physical activity is one of the most effective ways to manage your blood sugar. You don't need to run a marathon to see the benefits; even a simple daily walk can work wonders.\n\nHow it works:\nWhen you exercise, your muscles need energy. To get this energy, your body burns glucose (sugar) from your bloodstream, naturally lowering your blood sugar levels. Furthermore, regular walking makes your body more sensitive to insulin, meaning your cells are better able to use any available insulin to take up glucose during and after activity.\n\nTips for success:\n- Aim for at least 30 minutes of brisk walking most days of the week.\n- Try a 10-minute walk after each main meal; studies show post-meal walks are incredibly effective at blunting blood sugar spikes.\n- Wear comfortable shoes and stay hydrated!"
  },
  'Understanding the Glycemic Index': {
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=300&auto=format&fit=crop',
    content: "The Glycemic Index (GI) is a tool that measures how quickly and how significantly a specific food can raise your blood sugar levels.\n\nFoods are ranked on a scale of 0 to 100:\n\n- Low GI (55 or less): These foods are digested and absorbed slowly, causing a slower and smaller rise in blood sugar. Examples: Oats, beans, lentils, most fruits, and non-starchy vegetables.\n\n- Medium GI (56 to 69): Examples: Whole wheat bread, brown rice, and sweet potatoes.\n\n- High GI (70 and above): These foods are rapidly digested and cause a sharp spike in blood sugar. Examples: White bread, white rice, potatoes, and sugary sodas.\n\nWhy it matters:\nFocusing your diet around low GI foods helps prevent massive blood sugar spikes and crashes, keeping your energy stable and making diabetes management much easier."
  },
  'The Connection Between Sleep and Blood Sugar': {
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=300&auto=format&fit=crop',
    content: "You might be surprised to learn that how much you sleep directly impacts your blood sugar control.\n\nLack of sleep causes physical stress on the body. When your body is stressed, it releases hormones like cortisol. Cortisol naturally raises your blood sugar to give your body 'energy' to deal with the stress. Additionally, sleep deprivation decreases your body's sensitivity to insulin.\n\nIf you consistently get less than 7 hours of sleep, you may notice your fasting blood sugar is higher in the morning, and your body struggles to process carbohydrates throughout the day.\n\nTips for better sleep:\n- Maintain a consistent sleep schedule, even on weekends.\n- Keep your bedroom cool and dark.\n- Avoid heavy, late-night snacking.\n- Limit screen time at least one hour before bed."
  },
  'Delicious Sugar-Free Dessert Recipes': {
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=300&auto=format&fit=crop',
    content: "Craving something sweet but want to keep your glucose in check? Try these simple, low-carb, sugar-free dessert ideas!\n\n1. Berry Chia Seed Pudding\nMix 2 tablespoons of chia seeds with 1/2 cup of unsweetened almond milk and a dash of vanilla extract. Let it sit in the fridge overnight. Top with fresh raspberries and a sprinkle of cinnamon before eating.\n\n2. Dark Chocolate & Almonds\nSometimes simple is best. A small handful of roasted almonds paired with 1-2 squares of high-quality dark chocolate (85% cocoa or higher) provides a rich, satisfying crunch with minimal impact on blood sugar.\n\n3. Greek Yogurt Parfait\nTake 1/2 cup of plain, unsweetened Greek yogurt. Layer it with a handful of blueberries and a tablespoon of chopped walnuts. It's creamy, packed with protein, and completely guilt-free!"
  },
  'Managing Stress for Better Glucose Control': {
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=300&auto=format&fit=crop',
    content: "When you're feeling stressed, your blood sugar often rises. This is an evolutionary response: stress triggers your 'fight or flight' response, causing your body to release glucose and fat into the bloodstream to provide energy for muscles to respond to the perceived threat.\n\nIf you have diabetes, your body can't process this extra glucose properly, leading to high blood sugar readings even if you haven't eaten anything!\n\nHow to combat it:\n- Deep Breathing: Practice 4-7-8 breathing (inhale for 4 seconds, hold for 7, exhale for 8).\n- Meditation: Even 5 minutes a day can lower baseline cortisol levels.\n- Gentle Movement: Yoga or stretching can relieve physical tension and clear your mind.\n- Talk to Someone: Don't bottle up anxiety. Reach out to friends, family, or a professional therapist."
  }
};

const DEFAULT_CONTENT = "This article's content is currently being written by our health experts. Please check back later!";
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1505576391880-b3f9d713dc4f?q=80&w=300&auto=format&fit=crop";

export default function ArticleScreen({ navigation, route }) {
  const title = route.params?.title || 'Health Article';
  const articleData = ARTICLE_DATA[title];
  
  const content = articleData ? articleData.content : DEFAULT_CONTENT;
  const imageUri = articleData ? articleData.image : DEFAULT_IMAGE;

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Article" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Image source={{ uri: imageUri }} style={styles.heroImage} />
        
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.body}>{content}</Text>
          
          <TouchableOpacity 
            style={styles.linkButton} 
            activeOpacity={0.8}
            onPress={() => Linking.openURL('https://www.healthline.com/health/diabetes')}
          >
            <Text style={styles.linkButtonText}>Read Full Article</Text>
            <ExternalLink size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContent: { paddingBottom: 60 },
  heroImage: {
    width: '100%',
    height: 240,
    backgroundColor: '#f1f5f9',
  },
  textContainer: {
    padding: 24,
  },
  title: { 
    fontSize: 26, 
    fontWeight: '800', 
    color: '#0f172a', 
    lineHeight: 34, 
    marginBottom: 24,
    letterSpacing: -0.5
  },
  body: { 
    fontSize: 16, 
    color: '#334155', 
    lineHeight: 28,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#14b8a6',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 40,
    gap: 8,
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  linkButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
