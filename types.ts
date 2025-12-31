
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  price: number; // Changed to number for calculations
  imagePrompt: string;
  imageUrl?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export enum MenuCategory {
  COMBOS = 'Combos & Meals',
  CHICKEN = 'Main Chicken Items',
  SIDES = 'Sides',
  CAULI = "Dave's NOT Chicken (Cauliflower)",
  DRINKS = 'Milkshakes & Drinks'
}

export interface GeneratedImageData {
  itemId: string;
  url: string;
}
