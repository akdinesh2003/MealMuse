import {
  Apple, Egg, Milk, Car, Carrot, Cheese, ChefHat, Wheat, Fish, Beef, Drumstick, Banana, Grape, Leaf, Clapperboard,
  type LucideProps,
} from 'lucide-react';
import type { FC } from 'react';

interface IngredientIconProps extends LucideProps {
  name: string;
}

const iconMap: Record<string, FC<LucideProps>> = {
  apple: Apple,
  egg: Egg,
  milk: Milk,
  cheese: Cheese,
  flour: Wheat,
  bread: Wheat,
  fish: Fish,
  salmon: Fish,
  beef: Beef,
  steak: Beef,
  chicken: Drumstick,
  banana: Banana,
  grapes: Grape,
  salad: Leaf,
  lettuce: Leaf,
  spinach: Leaf,
  carrot: Carrot,
  popcorn: Clapperboard,
};

const IngredientIcon: FC<IngredientIconProps> = ({ name, ...props }) => {
  const normalizedName = name.toLowerCase();
  for (const key in iconMap) {
    if (normalizedName.includes(key)) {
      const IconComponent = iconMap[key];
      return <IconComponent {...props} />;
    }
  }
  return <ChefHat {...props} />;
};

export default IngredientIcon;
