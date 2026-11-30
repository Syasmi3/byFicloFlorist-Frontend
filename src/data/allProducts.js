import { catalogProducts } from './catalog'
import { bestSellers } from './products'

export const FILTER_GROUPS = [
  {
    key: 'flowerType',
    title: 'By Flowers Type',
    options: [
      { value: 'roses', label: 'Roses' },
      { value: 'tulips', label: 'Tulips' },
      { value: 'lilies', label: 'Lilies' },
      { value: 'orchids', label: 'Orchids' },
      { value: 'daisies', label: 'Daisies' },
      { value: 'sunflowers', label: 'Sunflowers' },
    ],
  },
  {
    key: 'occasion',
    title: 'By Occasion',
    options: [
      { value: 'graduation', label: 'Graduation' },
      { value: 'birthday', label: 'Birthday' },
      { value: 'anniversary', label: 'Anniversary' },
      { value: 'congratulations', label: 'Congratulations' },
      { value: 'just-because', label: 'Just Because' },
    ],
  },
  {
    key: 'color',
    title: 'By Color',
    options: [
      { value: 'red', label: 'Red' },
      { value: 'pink', label: 'Pink' },
      { value: 'white', label: 'White' },
      { value: 'blue', label: 'Blue' },
      { value: 'green', label: 'Green' },
      { value: 'black', label: 'Black' },
      { value: 'yellow', label: 'Yellow' },
      { value: 'purple', label: 'Purple' },
      { value: 'mixed', label: 'Mixed' },
    ],
  },
  {
    key: 'recipient',
    title: 'By Recipient',
    options: [
      { value: 'for-her', label: 'For Her' },
      { value: 'for-him', label: 'For Him' },
      { value: 'for-kids', label: 'For Kids' },
      { value: 'corporate-gifts', label: 'Corporate Gifts' },
    ],
  },
  {
    key: 'availability',
    title: 'Availability',
    options: [
      { value: 'in-stock', label: 'In Stock' },
      { value: 'out-of-stock', label: 'Out of Stocks' },
    ],
  },
]

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default Sorting' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
]

function inferAttributes(product) {
  const name = product.name.toLowerCase()
  const attrs = {
    flowerType: ['roses'],
    color: ['pink'],
    occasion: ['birthday', 'just-because'],
    recipient: ['for-her'],
  }
  if (name.includes('sunflower')) {
    Object.assign(attrs, {
      flowerType: ['sunflowers'],
      color: ['yellow'],
      occasion: ['graduation', 'congratulations'],
    })
  } else if (name.includes('chocolate')) {
    Object.assign(attrs, {
      flowerType: [],
      color: ['red', 'black'],
      occasion: ['birthday', 'anniversary'],
      recipient: ['for-her', 'for-him'],
    })
  } else if (name.includes('money')) {
    Object.assign(attrs, {
      flowerType: [],
      color: ['green'],
      occasion: ['graduation', 'birthday'],
      recipient: ['for-her', 'for-him'],
    })
  } else if (name.includes('matcha')) {
    Object.assign(attrs, { flowerType: [], color: ['green', 'pink'] })
  } else if (name.includes('fresh')) {
    Object.assign(attrs, { color: ['red', 'mixed'] })
  }
  if (name.includes('graduation')) {
    Object.assign(attrs, {
      occasion: ['graduation', 'congratulations'],
      recipient: ['for-her', 'for-him'],
    })
  }
  return attrs
}

const OUT_OF_STOCK_DEMO = new Set(['008', '016']) 

export const allProducts = [
  ...catalogProducts.map((product) => ({ ...product, bestSeller: false })),
  ...bestSellers.map((product) => ({
    ...product,
    category: 'hand-bouquet',
    bestSeller: true,
  })),
].map((product) => ({
  ...product,
  ...inferAttributes(product),
  stock: OUT_OF_STOCK_DEMO.has(product.id) ? 0 : 10,
}))