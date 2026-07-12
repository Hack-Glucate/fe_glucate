import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, CheckCircle, AlertTriangle, AlertCircle, Info, Leaf, Activity } from 'lucide-react-native';
import { aiApi } from '../services/aiApi';
import { DataHub } from '../services/dataHub';
import { fetchProductByBarcode } from '../services/openFoodFacts';

const C = {
  bg: '#f8fafc',
  white: '#ffffff',
  teal: '#14b8a6',
  tealLight: '#ccfbf1',
  tealFaint: '#f0fdfa',
  navy: '#0f172a',
  text: '#0f172a',
  muted: '#64748b',
  border: '#e2e8f0',
  red: '#ef4444',
  orange: '#f59e0b',
  green: '#10b981',
  blue: '#3b82f6',
};

// Map NutriScore to Colors
const getNutriScoreColor = (score) => {
  const s = String(score || '').toLowerCase();
  if (s === 'a') return '#10b981';
  if (s === 'b') return '#84cc16';
  if (s === 'c') return '#eab308';
  if (s === 'd') return '#f97316';
  if (s === 'e') return '#ef4444';
  return C.muted;
};

// Map NOVA Group to description
const getNovaDescription = (group) => {
  if (group === 1) return 'Unprocessed';
  if (group === 2) return 'Processed ingredients';
  if (group === 3) return 'Processed foods';
  if (group === 4) return 'Ultra-processed';
  return 'Unknown';
};

export default function ScanDetailScreen({ route, navigation }) {
  const { barcode } = route.params;
  
  const [loading, setLoading] = useState(true);
  const [isLogging, setIsLogging] = useState(false);
  const [productData, setProductData] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchProductInfo();
  }, []);

  const fetchProductInfo = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const product = await fetchProductByBarcode(barcode);
      
      if (product) {
        const nutriments = product.nutriments || {};
        
        // 1. Determine Nutrition Basis
        const per = product.nutrition_data_per || '100g'; // Usually 'serving' or '100g'
        const isPerServing = per === 'serving';
        const suffix = isPerServing ? '_serving' : '_100g';
        
        const servingSize = product.serving_size || '';
        const quantity = product.quantity || '';
        const nutritionBasisLabel = isPerServing 
          ? `Per Serving ${servingSize ? `(${servingSize})` : ''}` 
          : `Per 100g/ml`;

        // 2. Extract Nutrients based on suffix (fallback to 100g or generic value)
        let sugarValue = parseFloat(nutriments[`sugars${suffix}`] || nutriments.sugars_100g || nutriments.sugars_value) || 0;
        let carbsValue = parseFloat(nutriments[`carbohydrates${suffix}`] || nutriments.carbohydrates_100g || nutriments.carbohydrates_value) || 0;
        let energyValue = parseFloat(nutriments[`energy-kcal${suffix}`] || nutriments['energy-kcal_100g'] || nutriments['energy-kcal_value']) || 0;
        let proteinValue = parseFloat(nutriments[`proteins${suffix}`] || nutriments.proteins_100g || nutriments.proteins_value) || 0;
        let fatValue = parseFloat(nutriments[`fat${suffix}`] || nutriments.fat_100g || nutriments.fat_value) || 0;

        // 3. Fallback AI estimation if completely empty
        let isEstimated = false;
        if (sugarValue === 0 && carbsValue === 0 && energyValue === 0 && product.product_name) {
          try {
            const aiEstimation = await aiApi.estimateNutrition(product.product_name);
            sugarValue = aiEstimation.sugar_g;
            carbsValue = aiEstimation.carbs_g;
            energyValue = aiEstimation.calories;
            isEstimated = true;
          } catch (estimateErr) {
            console.warn('Failed to estimate nutrition:', estimateErr);
          }
        }
        
        // 4. Extract other useful fields
        const nutriscore = product.nutriscore_grade || product.nutriscore;
        const nova_group = product.nova_group;
        const ecoscore = product.ecoscore_grade;
        const ingredients = product.ingredients_text || '';
        
        // Parse allergens
        let allergens = [];
        if (product.allergens_tags && Array.isArray(product.allergens_tags)) {
          allergens = product.allergens_tags.map(t => t.replace('en:', ''));
        }
        
        const parsedData = {
          food_name: product.product_name || 'Unknown Product',
          brand: product.brands || 'Unknown Brand',
          image_url: product.image_url || product.image_front_url || product.image_front_small_url,
          nutritionBasisLabel,
          isPerServing,
          sugarValue,
          carbsValue,
          energyValue,
          proteinValue,
          fatValue,
          nutriscore,
          nova_group,
          ecoscore,
          ingredients,
          allergens,
          isEstimated
        };
        
        setProductData(parsedData);
        
        // 5. Fetch AI Risk Score
        try {
          const scoreRes = await aiApi.getFoodScore(parsedData.sugarValue, parsedData.carbsValue);
          setAiAnalysis(scoreRes);
        } catch (e) {
          console.warn("AI Analysis failed", e);
        }
      } else {
        setErrorMsg('Product not found in database.');
      }
    } catch (err) {
      setErrorMsg('Network error. Failed to fetch product.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogFood = async () => {
    if (!productData) return;
    setIsLogging(true);
    try {
      // Menggunakan DataHub untuk mendistribusikan ke Backend, AI, dan Blockchain
      const result = await DataHub.distributeFoodLog({
        barcode: barcode,
        food_name: productData.food_name,
        portion_grams: productData.isPerServing ? 1 : 100, // 1 serving or 100g
        sugar_per_100g: productData.sugarValue, 
        carbs_per_100g: productData.carbsValue,
        calories_per_100g: productData.energyValue,
        fat_per_100g: productData.fatValue,
        protein_per_100g: productData.proteinValue,
        // The most important fields for the new backend logic:
        sugar_consumed: productData.sugarValue,
        carbs_consumed: productData.carbsValue,
        calories_consumed: productData.energyValue,
        fat_consumed: productData.fatValue,
        protein_consumed: productData.proteinValue,
        meal_type: 'snack'
      });
      
      console.log("Distribute Result:", result);
      alert('Food successfully added to history!');
      navigation.navigate('MainTabs', { screen: 'Dashboard' }); 
    } catch (e) {
      alert('Failed to add log: ' + e.message);
    } finally {
      setIsLogging(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={C.teal} />
        <Text style={{ marginTop: 16, color: C.muted, fontWeight: '500' }}>Analyzing Product Data...</Text>
      </SafeAreaView>
    );
  }

  if (errorMsg) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <AlertCircle size={48} color={C.red} />
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity style={styles.backBtnError} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const getRiskColor = (riskScore) => {
    if (riskScore <= 3) return C.green;
    if (riskScore <= 6) return C.orange;
    return C.red;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={24} color={C.navy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nutrition Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Header Product */}
        <View style={styles.card}>
          {productData.image_url ? (
            <Image source={{ uri: productData.image_url }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <View style={[styles.productImage, { backgroundColor: C.border, justifyContent: 'center', alignItems: 'center' }]}>
              <Text style={{ color: C.muted }}>No Image Available</Text>
            </View>
          )}
          
          <Text style={styles.brandName}>{productData.brand}</Text>
          <Text style={styles.productName}>{productData.food_name}</Text>
          <Text style={styles.barcodeText}>Barcode: {barcode}</Text>
        </View>


        {/* Nutrition Values */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
            <Text style={styles.sectionTitle}>Nutrition Facts</Text>
            <View style={styles.basisBadge}>
              <Text style={styles.basisBadgeText}>{productData.nutritionBasisLabel}</Text>
            </View>
          </View>
          
          {productData.isEstimated && (
            <View style={styles.warningBox}>
              <AlertTriangle size={16} color={C.orange} />
              <Text style={styles.warningText}>
                Official nutrition data missing. Values are AI estimations.
              </Text>
            </View>
          )}
          
          <View style={styles.nutritionGrid}>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutValue}>{parseFloat(productData.sugarValue).toFixed(1)}g</Text>
              <Text style={styles.nutLabel}>Sugar</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutValue}>{parseFloat(productData.carbsValue).toFixed(1)}g</Text>
              <Text style={styles.nutLabel}>Carbs</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutValue}>{Math.round(productData.energyValue)}</Text>
              <Text style={styles.nutLabel}>Kcal</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutValue}>{parseFloat(productData.proteinValue).toFixed(1)}g</Text>
              <Text style={styles.nutLabel}>Protein</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutValue}>{parseFloat(productData.fatValue).toFixed(1)}g</Text>
              <Text style={styles.nutLabel}>Fat</Text>
            </View>
          </View>

          {/* AI Risk Assessment */}
          {aiAnalysis && (
            <View style={styles.aiRiskContainer}>
              <View style={styles.aiHeader}>
                <Activity size={20} color={getRiskColor(aiAnalysis.diabetes_risk_score)} />
                <Text style={styles.sectionTitleAi}>AI Risk Assessment</Text>
              </View>
              
              <View style={[styles.riskBadge, { backgroundColor: getRiskColor(aiAnalysis.diabetes_risk_score) + '15' }]}>
                <Text style={[styles.riskBadgeText, { color: getRiskColor(aiAnalysis.diabetes_risk_score) }]}>
                  Risk Score: {aiAnalysis.diabetes_risk_score}/10 - {aiAnalysis.category}
                </Text>
              </View>
              <Text style={styles.aiExplanation}>{aiAnalysis.explanation}</Text>
            </View>
          )}
        </View>

        {/* Ingredients and Allergens */}
        {(productData.ingredients || productData.allergens.length > 0) && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Ingredients & Composition</Text>
            
            {productData.allergens.length > 0 && (
              <View style={styles.allergensContainer}>
                {productData.allergens.map((alg, idx) => (
                  <View key={idx} style={styles.allergenChip}>
                    <Text style={styles.allergenText}>{alg}</Text>
                  </View>
                ))}
              </View>
            )}
            
            {productData.ingredients ? (
              <Text style={styles.ingredientsText}>{productData.ingredients}</Text>
            ) : (
              <Text style={[styles.ingredientsText, { fontStyle: 'italic', color: C.muted }]}>Ingredients not listed.</Text>
            )}
          </View>
        )}
        
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleLogFood} activeOpacity={0.88} disabled={isLogging}>
          <Text style={styles.primaryBtnText}>{isLogging ? 'Saving to Backend...' : 'Log Makanan Ini'}</Text>
          <CheckCircle size={20} color={C.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centerContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.white },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 20, backgroundColor: C.bg },
  headerTitle: { fontSize: 18, fontWeight: '700', color: C.navy },
  content: { padding: 16, gap: 16 },
  
  card: { backgroundColor: C.white, borderRadius: 24, padding: 20, shadowColor: C.navy, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  productImage: { width: '100%', height: 180, borderRadius: 16, marginBottom: 16 },
  brandName: { fontSize: 13, fontWeight: '700', color: C.teal, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  productName: { fontSize: 22, fontWeight: '800', color: C.navy, marginBottom: 6 },
  barcodeText: { fontSize: 13, color: C.muted },
  
  scoresContainer: { flexDirection: 'row', gap: 12 },
  scoreCard: { flex: 1, backgroundColor: C.white, borderRadius: 16, padding: 16, borderTopWidth: 4, shadowColor: C.navy, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, alignItems: 'center' },
  scoreTitle: { fontSize: 12, fontWeight: '700', color: C.muted, textTransform: 'uppercase', marginBottom: 8 },
  scoreValue: { fontSize: 24, fontWeight: '900' },
  scoreSubtitle: { fontSize: 11, fontWeight: '600', color: C.muted, marginTop: 4, textAlign: 'center' },
  
  sectionTitle: { fontSize: 17, fontWeight: '800', color: C.navy },
  basisBadge: { backgroundColor: C.tealFaint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: C.tealLight },
  basisBadgeText: { fontSize: 12, fontWeight: '700', color: C.teal },
  
  warningBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff7ed', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#ffedd5', gap: 10 },
  warningText: { flex: 1, color: C.orange, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  
  nutritionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  nutritionBox: { flex: 1, minWidth: '30%', backgroundColor: C.bg, borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  nutValue: { fontSize: 18, fontWeight: '800', color: C.navy, marginBottom: 4 },
  nutLabel: { fontSize: 12, fontWeight: '600', color: C.muted },
  
  aiRiskContainer: { marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: C.border },
  aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionTitleAi: { fontSize: 16, fontWeight: '800', color: C.navy, marginLeft: 8 },
  riskBadge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginBottom: 12 },
  riskBadgeText: { fontSize: 14, fontWeight: '800' },
  aiExplanation: { fontSize: 14, lineHeight: 22, color: C.navy, fontWeight: '500' },
  
  allergensContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, marginBottom: 16 },
  allergenChip: { backgroundColor: '#fef2f2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#fca5a5' },
  allergenText: { color: C.red, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  ingredientsText: { fontSize: 14, lineHeight: 22, color: C.navy, marginTop: 8 },
  
  footer: { padding: 20, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border },
  primaryBtn: { backgroundColor: C.teal, borderRadius: 20, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  primaryBtnText: { color: C.white, fontSize: 16, fontWeight: '800' },
  errorText: { marginTop: 16, fontSize: 16, color: C.navy, fontWeight: '600', textAlign: 'center', marginBottom: 24, paddingHorizontal: 32 },
  backBtnError: { paddingVertical: 14, paddingHorizontal: 32, backgroundColor: C.teal, borderRadius: 16 },
  backBtnText: { color: C.white, fontWeight: '800', fontSize: 16 },
});
