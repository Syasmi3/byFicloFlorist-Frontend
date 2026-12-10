// GANTI dengan data resmi dari admin by.Ficlo sebelum digunakan untuk transaksi nyata.
export const STORE_CONFIG = {
  bank: {
    name: 'BCA',
    accountNumber: '1234567890',
    accountHolder: 'by.ficlo florist (CONTOH)',
  },
  shippingZones: [
    { id: 'zone-1', name: 'Zona 1 (Cimanggis, Depok)', fee: 10000 },
    { id: 'zone-2', name: 'Zona 2 (Depok dan sekitar)', fee: 15000 },
    { id: 'zone-3', name: 'Zona 3 (Jakarta Selatan dan Timur)', fee: 25000 },
    { id: 'zone-4', name: 'Zona 4 (Bogor dan Bekasi)', fee: 30000 },
    { id: 'zone-5', name: 'Zona 5 (Jabodetabek lainnya)', fee: 40000 },
  ],
  arrangementFee: 0,
  paymentDeadlineHours: 24,
  orderCutoffHour: 14,
  uniqueTransferCode: {
    min: 1,
    max: 99,
  },
}
