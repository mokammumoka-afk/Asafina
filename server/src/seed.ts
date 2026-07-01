import 'dotenv/config';
import mongoose from 'mongoose';
import { MenuCategory, MenuItem, LoyaltySettings } from './models';

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI as string);
  console.log('Connected to DB');

  await MenuCategory.deleteMany({});
  await MenuItem.deleteMany({});

  const categories = await MenuCategory.insertMany([
    { name: 'Burger', nameAr: 'برجر', icon: '🍔', order: 1 },
    { name: 'Pizza', nameAr: 'بيتزا', icon: '🍕', order: 2 },
    { name: 'Salad', nameAr: 'سلطة', icon: '🥗', order: 3 },
    { name: 'Sushi', nameAr: 'سوشي', icon: '🍣', order: 4 },
    { name: 'Extras', nameAr: 'إضافات', icon: '🍟', order: 5 },
  ]);

  const [burger, pizza, salad, sushi, extras] = categories;

  await MenuItem.insertMany([
    // Burgers
    {
      name: 'Classic Burger', nameAr: 'برجر كلاسيك', description: 'Classic beef burger', descriptionAr: 'برجر لحم كلاسيكي مع الخضار الطازجة',
      categoryId: burger._id, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
      basePrice: 12, sizes: [{ size: 'small', price: 10 }, { size: 'medium', price: 12 }, { size: 'large', price: 15 }],
      rating: 4.8, reviewCount: 124, deliveryTime: 25, available: true, featured: true,
    },
    {
      name: 'Double Smash', nameAr: 'دبل سماش', description: 'Double patty smash burger', descriptionAr: 'برجر سماش مزدوج مع الجبن الأمريكي',
      categoryId: burger._id, image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400',
      basePrice: 18, sizes: [{ size: 'small', price: 15 }, { size: 'medium', price: 18 }, { size: 'large', price: 22 }],
      rating: 4.9, reviewCount: 87, deliveryTime: 30, available: true, featured: true,
    },
    {
      name: 'Crispy Chicken', nameAr: 'كريسبي تشيكن', description: 'Crispy fried chicken burger', descriptionAr: 'برجر دجاج مقرمش مع الصوص الحار',
      categoryId: burger._id, image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400',
      basePrice: 14, sizes: [{ size: 'small', price: 12 }, { size: 'medium', price: 14 }, { size: 'large', price: 17 }],
      rating: 4.7, reviewCount: 203, deliveryTime: 20, available: true, featured: false,
    },
    // Pizzas
    {
      name: 'Margherita', nameAr: 'مارغريتا', description: 'Classic margherita pizza', descriptionAr: 'بيتزا مارغريتا الكلاسيكية',
      categoryId: pizza._id, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
      basePrice: 15, sizes: [{ size: 'small', price: 12 }, { size: 'medium', price: 15 }, { size: 'large', price: 20 }],
      rating: 4.6, reviewCount: 156, deliveryTime: 35, available: true, featured: true,
    },
    {
      name: 'BBQ Chicken', nameAr: 'بيتزا دجاج بي بي كيو', description: 'BBQ chicken pizza', descriptionAr: 'بيتزا دجاج مع صوص البي بي كيو',
      categoryId: pizza._id, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
      basePrice: 18, sizes: [{ size: 'small', price: 15 }, { size: 'medium', price: 18 }, { size: 'large', price: 23 }],
      rating: 4.8, reviewCount: 98, deliveryTime: 40, available: true, featured: false,
    },
    // Salads
    {
      name: 'Caesar Salad', nameAr: 'سلطة سيزر', description: 'Classic Caesar salad', descriptionAr: 'سلطة سيزر الكلاسيكية مع الكروتون',
      categoryId: salad._id, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
      basePrice: 8, sizes: [{ size: 'small', price: 7 }, { size: 'medium', price: 8 }, { size: 'large', price: 11 }],
      rating: 4.5, reviewCount: 67, deliveryTime: 15, available: true, featured: false,
    },
    // Sushi
    {
      name: 'Salmon Roll', nameAr: 'رول السلمون', description: 'Fresh salmon roll', descriptionAr: 'رول سلمون طازج مع الأفوكادو',
      categoryId: sushi._id, image: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=400',
      basePrice: 22, sizes: [{ size: 'small', price: 18 }, { size: 'medium', price: 22 }, { size: 'large', price: 28 }],
      rating: 4.9, reviewCount: 142, deliveryTime: 20, available: true, featured: true,
    },
    // Extras
    {
      name: 'French Fries', nameAr: 'بطاطس مقلية', description: 'Crispy french fries', descriptionAr: 'بطاطس مقلية مقرمشة',
      categoryId: extras._id, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
      basePrice: 5, sizes: [{ size: 'small', price: 4 }, { size: 'medium', price: 5 }, { size: 'large', price: 7 }],
      rating: 4.4, reviewCount: 310, deliveryTime: 10, available: true, featured: false,
    },
  ]);

  await LoyaltySettings.findOneAndUpdate({}, {
    pointsPerDollar: 10,
    pointsRedeemValue: 100,
    minPointsToRedeem: 100,
  }, { upsert: true });

  console.log('✅ Seed completed');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
