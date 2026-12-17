const MAX_WIDTH = 1080
const MAX_HEIGHT = 1920

// Reads an image file, scales it down to fit inside 1080 x 1920 px,
// and returns it as a JPEG data URL.
export function imageFileToDataUrl(file, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('The file is not an image.'))
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        URL.revokeObjectURL(url)
        reject(new Error('The image has no size.'))
        return
      }
      const scale = Math.min(1, MAX_WIDTH / img.naturalWidth, MAX_HEIGHT / img.naturalHeight)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
      const ctx = canvas.getContext('2d')
      // JPEG has no transparency. Paint white first so clear areas do not turn black.
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const dataUrl = canvas.toDataURL('image/jpeg', quality)
      // A canvas the browser cannot draw gives "data:," instead of an image.
      if (!dataUrl.startsWith('data:image/')) {
        reject(new Error('The browser could not shrink this image.'))
        return
      }
      resolve(dataUrl)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('The browser could not read this image.'))
    }
    img.src = url
  })
}
