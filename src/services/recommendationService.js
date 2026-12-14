import api, { toApiError } from './api'

const imageFiles = import.meta.glob('../assets/{best-seller,our-katalog}/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

function resolveImage(image) {
  if (!image) return null
  if (/^https?:\/\//.test(image)) return image
  return imageFiles[`../assets/${image}`] ?? null
}

export async function getRecommendations({ budget, theme, occasion }) {
  try {
    const { data: response } = await api.post('/recommendations', {
      budget,
      theme,
      occasion,
    })
    const data = response?.data ?? response
    return {
      ...data,
      items: Array.isArray(data?.items)
        ? data.items.map((item) => ({
            ...item,
            image: resolveImage(item.image),
          }))
        : [],
    }
  } catch (error) {
    throw toApiError(error)
  }
}
