/**
 * Open Food Facts API v3.6 client.
 *
 * Fetches product nutrition data from the public Open Food Facts database.
 * Falls back gracefully when a product is not found or the API is unreachable.
 */

const BASE_URL = "https://world.openfoodfacts.net/api/v3.6";

/**
 * Fields requested from v3.6 — keeps the response compact.
 * `nutrition` is the v3.6 structured nutrition object,
 * `nutriments` is the legacy flat map (still returned by some products).
 */
const PRODUCT_FIELDS = [
  "product_name",
  "brands",
  "quantity",
  "serving_size",
  "nutriments",
  "nutrition",
  "nutrition_data",
  "nutrition_data_per",
  "nutrient_levels",
  "ingredients_text",
  "product_quantity",
  "product_quantity_unit",
  "image_url",
  "image_front_url",
  "image_front_small_url",
  "nutriscore",
  "nova_group",
  "ecoscore_grade",
  "allergens_tags",
  "categories_tags",
].join(",");

/**
 * Converts the v3.6 `nutrition.input_sets` structure into a flat
 * `nutriments`-like object compatible with the existing
 * `buildVisibleNutrientItems` utility.
 *
 * @param {object[]} inputSets – `product.nutrition.input_sets`
 * @returns {object}           – flat map, e.g. { "energy-kcal_serving": 350, … }
 */
const flattenInputSets = (inputSets) => {
  if (!Array.isArray(inputSets) || inputSets.length === 0) {
    return {};
  }

  const flat = {};

  for (const inputSet of inputSets) {
    const per = inputSet?.per || "100g"; // "serving" | "100g" | "100ml"
    const suffix =
      per === "serving" ? "_serving" : per === "100ml" ? "_100ml" : "_100g";

    const nutrients = inputSet?.nutrients;
    if (!nutrients || typeof nutrients !== "object") {
      continue;
    }

    for (const [nutrientKey, nutrientData] of Object.entries(nutrients)) {
      if (nutrientKey === "nova-group") {
        continue; // skip non-nutritional data
      }

      const value =
        typeof nutrientData === "object" ? nutrientData?.value : nutrientData;

      if (value === null || value === undefined) {
        continue;
      }

      const flatKey = `${nutrientKey}${suffix}`;
      flat[flatKey] = value;

      // Also store the unit if provided
      if (typeof nutrientData === "object" && nutrientData?.unit) {
        flat[`${nutrientKey}_unit`] = nutrientData.unit;
      }
    }
  }

  return flat;
};

/**
 * Merges the legacy `nutriments` object with the v3.6
 * `nutrition.input_sets` data. The input_sets data is treated as
 * supplementary — it fills gaps but does not override existing nutriment keys.
 *
 * @param {object} product – raw product from v3.6 response
 * @returns {object}       – merged nutriments map
 */
export const getMergedNutriments = (product) => {
  const legacyNutriments = product?.nutriments || {};
  const inputSetsFlat = flattenInputSets(product?.nutrition?.input_sets);

  // Start with legacy and fill in any keys from input_sets that aren't already present.
  const merged = { ...inputSetsFlat, ...legacyNutriments };

  // If legacy was empty but input_sets had data, prefer input_sets completely
  if (Object.keys(legacyNutriments).length === 0) {
    return inputSetsFlat;
  }

  return merged;
};

/**
 * Get the nutrition data per basis from v3.6 data.
 *
 * @param {object} product – raw product from v3.6 response
 * @returns {string}       – "serving" | "100g" | "100ml" | ""
 */
export const getNutritionDataPer = (product) => {
  if (product?.nutrition_data_per) {
    return product.nutrition_data_per;
  }

  const inputSets = product?.nutrition?.input_sets;
  if (Array.isArray(inputSets) && inputSets.length > 0) {
    return inputSets[0]?.per || "";
  }

  return "";
};

/**
 * Fetch a product from the Open Food Facts v3.6 API.
 *
 * @param {string} barcode – the product barcode (EAN-8/13, UPC-A, etc.)
 * @returns {Promise<object|null>} – product data, or null if not found / error
 */
export const fetchProductByBarcode = async (barcode) => {
  if (!barcode) {
    return null;
  }

  try {
    const url = `${BASE_URL}/product/${barcode}?fields=${PRODUCT_FIELDS}`;
    const response = await fetch(url);
    const data = await response.json();

    // v3.6 uses result.id instead of status === 1
    if (data?.result?.id !== "product_found") {
      return null;
    }

    const product = data.product;
    if (!product) {
      return null;
    }

    // Merge nutriments from both legacy and v3.6 input_sets
    const mergedNutriments = getMergedNutriments(product);
    const nutritionDataPer = getNutritionDataPer(product);

    return {
      ...product,
      nutriments: mergedNutriments,
      nutrition_data_per: nutritionDataPer,
      // Keep v2-style status flag for compatibility with existing code
      _api_version: "v3.6",
    };
  } catch (error) {
    console.error("[OpenFoodFacts] Fetch error:", error);
    return null;
  }
};
