from fastapi import APIRouter
from typing import Dict, List

router = APIRouter(prefix="/api/food-guidance", tags=["Food Guidance"])

FOOD_DATABASE = {
    "diabetes": {
        "title": "Diabetes Diet Management",
        "foodsToInclude": [
            "Leafy green vegetables (spinach, kale, collard greens)",
            "Whole grains (quinoa, oats, brown rice)",
            "Lean proteins (chicken, turkey, fish, tofu)",
            "Healthy fats (avocados, nuts, olive oil)",
            "High-fiber beans and legumes"
        ],
        "foodsToAvoid": [
            "Sugary sodas, juices and sweetened teas",
            "Refined carbs (white bread, white pasta, pastries)",
            "Processed meats with high sodium and preservatives",
            "Trans fats and deep-fried fast foods"
        ],
        "guidance": "Focus on low glycemic index foods that cause slow, steady rises in blood sugar rather than sudden spikes. Space meals evenly throughout the day."
    },
    "hypertension": {
        "title": "High Blood Pressure / Hypertension (DASH Diet)",
        "foodsToInclude": [
            "Potassium-rich foods (bananas, sweet potatoes, spinach)",
            "Berries (blueberries, strawberries, raspberries containing flavonoids)",
            "Oatmeal and low-sodium whole grains",
            "Fat-free or low-fat dairy options",
            "Garlic, herbs, and spices (to replace salt)"
        ],
        "foodsToAvoid": [
            "Table salt and high-sodium seasoning blends",
            "Canned soups and processed frozen dinners",
            "Pickled foods, condiments and soy sauce",
            "Caffeine-loaded energy drinks and excessive alcohol"
        ],
        "guidance": "Limit daily sodium intake to under 1,500 - 2,000 mg. Emphasize potassium, calcium, and magnesium to help blood vessels relax and lower tension."
    },
    "heart_health": {
        "title": "General Heart-Healthy Nutrition",
        "foodsToInclude": [
            "Fatty fish high in Omega-3 (salmon, mackerel, sardines)",
            "Walnuts, almonds, chia seeds, and flaxseeds",
            "Extra virgin olive oil as primary cooking fat",
            "Colorful berries, tomatoes and citrus fruits",
            "Oats, barley, and high soluble-fiber foods"
        ],
        "foodsToAvoid": [
            "Butter, lard, palm oil (saturated fats)",
            "Processed bakery items containing hydrogenated oils",
            "Red meat and fatty cuts of beef or pork",
            "Excessive sugar and high-fructose corn syrup"
        ],
        "guidance": "Reduce saturated and trans fats to decrease LDL cholesterol. Soluble fiber binds cholesterol in the digestive system and drags it out of the body."
    },
    "recovery": {
        "title": "Recovery & Convalescence Nutrition",
        "foodsToInclude": [
            "Protein-rich broths, eggs, and shredded poultry",
            "Greek yogurt, cottage cheese and dairy/plant milks",
            "Soft-cooked vegetables (carrots, pumpkin, zucchini)",
            "Smoothies with protein powder and mixed fruits",
            "Hydration fluids (coconut water, oral rehydration solutions)"
        ],
        "foodsToAvoid": [
            "Hard, crunchy, or fibrous foods that are hard to swallow or digest",
            "Highly spicy foods, chili, and hot sauces",
            "Carbonated drinks that cause gas and bloating",
            "Greasy, heavy, and oily dishes"
        ],
        "guidance": "Prioritize high-quality protein and hydration. Eat small, frequent meals if appetite is low, and focus on soft, easily digestible, nutrient-dense ingredients."
    }
}

@router.get("")
def get_food_guidance():
    return {
        "success": True,
        "disclaimer": "This information is for general educational purposes and is not a substitute for professional medical advice.",
        "data": FOOD_DATABASE
    }
