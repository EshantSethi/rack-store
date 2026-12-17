export type Category = 'Tops' | 'Bottoms' | 'Outerwear' | 'Footwear' | 'Accessories'

export type Product = {
  id: string
  brand: string
  name: string
  category: Category
  price: number
  mrp: number
  image: string
  variantLabel: 'Size' | 'Colour'
  variants: string[]
  condition: 'Deadstock' | 'Like new' | 'Gently worn'
}

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&h=750&fit=crop&auto=format&q=70`

const CLOTHING = ['S', 'M', 'L', 'XL']
const SHOES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']

export const products: Product[] = [
  {
    id: 'p01', brand: 'Plain Folk', name: 'Heavyweight Blank Tee', category: 'Tops',
    price: 549, mrp: 999, image: img('1521572163474-6864f9cf17ab'),
    variantLabel: 'Size', variants: CLOTHING, condition: 'Deadstock',
  },
  {
    id: 'p02', brand: 'Moto & Co', name: 'Lambskin Biker Jacket', category: 'Outerwear',
    price: 4899, mrp: 8999, image: img('1551028719-00167b16eac5'),
    variantLabel: 'Size', variants: ['M', 'L'], condition: 'Gently worn',
  },
  {
    id: 'p03', brand: 'Haze Supply', name: 'Fog Grey Hoodie', category: 'Tops',
    price: 1299, mrp: 2499, image: img('1556821840-3a63f95609a7'),
    variantLabel: 'Size', variants: CLOTHING, condition: 'Like new',
  },
  {
    id: 'p04', brand: 'Old Mill', name: 'Dark Rinse Straight Jeans', category: 'Bottoms',
    price: 1499, mrp: 3299, image: img('1542272604-787c3835535d'),
    variantLabel: 'Size', variants: ['28', '30', '32', '34'], condition: 'Gently worn',
  },
  {
    id: 'p05', brand: 'Okiya', name: 'Lucky Cat Graphic Tee', category: 'Tops',
    price: 799, mrp: 1199, image: img('1576566588028-4147f3842f27'),
    variantLabel: 'Size', variants: ['S', 'M', 'L'], condition: 'Deadstock',
  },
  {
    id: 'p06', brand: 'Lot 22', name: 'Mesh Trucker Cap', category: 'Accessories',
    price: 399, mrp: 699, image: img('1588850561407-ed78c282e89b'),
    variantLabel: 'Colour', variants: ['White', 'Black', 'Olive'], condition: 'Deadstock',
  },
  {
    id: 'p07', brand: 'Haze Supply', name: 'Bone Peace Tee', category: 'Tops',
    price: 649, mrp: 1099, image: img('1503341504253-dff4815485f1'),
    variantLabel: 'Size', variants: CLOTHING, condition: 'Like new',
  },
  {
    id: 'p08', brand: 'Northbound', name: 'Rust MA-1 Bomber', category: 'Outerwear',
    price: 2199, mrp: 3999, image: img('1591047139829-d91aecb6caea'),
    variantLabel: 'Size', variants: ['S', 'M', 'L'], condition: 'Like new',
  },
  {
    id: 'p09', brand: 'Groundwork', name: 'Canvas Court Sneaker', category: 'Footwear',
    price: 2799, mrp: 4499, image: img('1549298916-b41d501d3772'),
    variantLabel: 'Size', variants: SHOES, condition: 'Like new',
  },
  {
    id: 'p10', brand: 'Old Mill', name: 'Pleated Work Trousers', category: 'Bottoms',
    price: 1199, mrp: 1999, image: img('1624378439575-d8705ad7ae80'),
    variantLabel: 'Size', variants: ['28', '30', '32', '34', '36'], condition: 'Deadstock',
  },
  {
    id: 'p11', brand: 'Lot 22', name: 'Everyday Daypack', category: 'Accessories',
    price: 1099, mrp: 1799, image: img('1553062407-98eeb64c6a62'),
    variantLabel: 'Colour', variants: ['Navy', 'Black'], condition: 'Like new',
  },
  {
    id: 'p12', brand: 'Plain Folk', name: 'Dusty Pink Joggers', category: 'Bottoms',
    price: 899, mrp: 1499, image: img('1594633312681-425c7b97ccd1'),
    variantLabel: 'Size', variants: ['S', 'M', 'L'], condition: 'Gently worn',
  },
  {
    id: 'p13', brand: 'Cobbler’s Son', name: 'Oxblood Leather Derby', category: 'Footwear',
    price: 3499, mrp: 5999, image: img('1614252235316-8c857d38b5f4'),
    variantLabel: 'Size', variants: SHOES, condition: 'Gently worn',
  },
  {
    id: 'p14', brand: 'Groundwork', name: 'Chunky Trail Runner', category: 'Footwear',
    price: 3199, mrp: 4999, image: img('1608231387042-66d1773070a5'),
    variantLabel: 'Size', variants: SHOES, condition: 'Deadstock',
  },
  {
    id: 'p15', brand: 'Northbound', name: 'Camel Belted Trench', category: 'Outerwear',
    price: 3899, mrp: 6499, image: img('1539533018447-63fcce2678e3'),
    variantLabel: 'Size', variants: ['S', 'M', 'L'], condition: 'Like new',
  },
  {
    id: 'p16', brand: 'Kumo', name: 'Check Flannel Overshirt', category: 'Tops',
    price: 1099, mrp: 1899, image: img('1607345366928-199ea26cfe3e'),
    variantLabel: 'Size', variants: CLOTHING, condition: 'Gently worn',
  },
]

export const categories: Category[] = ['Tops', 'Bottoms', 'Outerwear', 'Footwear', 'Accessories']

export function discountPercent(p: Pick<Product, 'price' | 'mrp'>) {
  return Math.round(((p.mrp - p.price) / p.mrp) * 100)
}

// pretend network call so the loading state is real
export function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve) => setTimeout(() => resolve(products), 700))
}
