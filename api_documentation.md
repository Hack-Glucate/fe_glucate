# Gluko API Documentation

**Base URL:** `http://localhost:8080/api/v1`  
**Content-Type:** `application/json`

---

## Authentication

Semua endpoint yang butuh auth wajib kirim header:
```
Authorization: Bearer <jwt_token>
```
Token didapat dari response `/auth/login` atau `/auth/register`.

---

## Standard Response Envelope

Semua response menggunakan format yang sama:

```json
{
  "success": true | false,
  "message": "Pesan deskriptif",
  "data": { ... }
}
```
`data` tidak ada di response kalau `success: false`.

---

## 1. Auth

### POST `/auth/register`
Daftar akun baru. Role default adalah `patient`.

**Request:**
```json
{
  "name": "Budi Santoso",
  "email": "budi@email.com",
  "password": "minimal6char",
  "role": "patient"
}
```
> `role` opsional. Isi `"doctor"` untuk daftar sebagai dokter.

**Response `201`:**
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "email": "budi@email.com",
      "name": "Budi Santoso",
      "role": "patient",
      "created_at": "2026-07-11T08:00:00Z"
    }
  }
}
```

**Error `409` — email sudah terdaftar:**
```json
{ "success": false, "message": "email sudah terdaftar" }
```

---

### POST `/auth/login`
Login dan dapatkan JWT token.

**Request:**
```json
{
  "email": "budi@email.com",
  "password": "minimal6char"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "email": "budi@email.com",
      "name": "Budi Santoso",
      "role": "patient"
    }
  }
}
```

**Error `401` — email/password salah:**
```json
{ "success": false, "message": "email atau password salah" }
```

---

## 2. User & Health Profile

> 🔒 Semua endpoint ini butuh JWT. Bisa diakses oleh `patient` maupun `doctor`.

### GET `/user/me`
Ambil data profil lengkap user yang sedang login.

**Response `200`:**
```json
{
  "success": true,
  "message": "Data user",
  "data": {
    "user": {
      "id": 1,
      "name": "Budi Santoso",
      "email": "budi@email.com",
      "role": "patient",
      "date_of_birth": null
    },
    "health_profile": {
      "id": 1,
      "user_id": 1,
      "diabetes_type": 2,
      "daily_sugar_target": 20,
      "daily_calorie_target": 1800,
      "weight_kg": 70,
      "height_cm": 170
    }
  }
}
```
> `health_profile` bisa `null` kalau belum pernah diisi.

---

### PATCH `/user/me`
Update nama user.

**Request:**
```json
{ "name": "Budi Santoso Baru" }
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Profil berhasil diupdate",
  "data": { "id": 1, "name": "Budi Santoso Baru", "email": "budi@email.com", "role": "patient" }
}
```

---

### PUT `/user/health-profile`
Buat atau update health profile (idempotent — aman dipanggil berkali-kali).

**Request:**
```json
{
  "diabetes_type": 2,
  "daily_sugar_target": 20.0,
  "daily_calorie_target": 1800.0,
  "weight_kg": 70.5,
  "height_cm": 170.0
}
```

| Field | Tipe | Keterangan |
|---|---|---|
| `diabetes_type` | int | 0=normal, 1=tipe1, 2=tipe2, 3=prediabetes |
| `daily_sugar_target` | float | gram/hari. Default: 25g (WHO) |
| `daily_calorie_target` | float | kkal/hari. Default: 2000 |
| `weight_kg` | float | Berat badan dalam kg |
| `height_cm` | float | Tinggi badan dalam cm |

**Response `200`:**
```json
{
  "success": true,
  "message": "Health profile berhasil disimpan",
  "data": {
    "id": 1,
    "user_id": 1,
    "diabetes_type": 2,
    "daily_sugar_target": 20,
    "daily_calorie_target": 1800,
    "weight_kg": 70.5,
    "height_cm": 170
  }
}
```

---

### GET `/user/health-profile`
Ambil health profile saja.

**Response `200`:** sama dengan data di PUT response.  
**Error `404`:** kalau belum pernah diisi.

---

## 3. Food — Barcode & Log

> 🔒 Patient only.


### POST `/logs`
Catat makanan yang dikonsumsi. Bisa dari barcode atau input manual.

#### Mode Barcode:
```json
{
  "barcode": "8999909012345",
  "portion_grams": 85,
  "meal_type": "lunch",
  "notes": "Makan siang di kantin"
}
```

#### Mode Manual:
```json
{
  "food_name": "Nasi Padang",
  "calories_per_100g": 150,
  "sugar_per_100g": 2.5,
  "carbs_per_100g": 30,
  "fat_per_100g": 3,
  "protein_per_100g": 5,
  "portion_grams": 300,
  "meal_type": "dinner"
}
```

| Field | Nilai valid |
|---|---|
| `meal_type` | `"breakfast"`, `"lunch"`, `"dinner"`, `"snack"` |
| `logged_at` | ISO 8601 datetime, opsional. Default: sekarang |

**Response `201`:**
```json
{
  "success": true,
  "message": "Log makanan berhasil ditambahkan",
  "data": {
    "id": 12,
    "user_id": 1,
    "food_name": "Indomie Goreng",
    "portion_grams": 85,
    "sugar_consumed": 2.975,
    "calories_consumed": 385.05,
    "carbs_consumed": 55.42,
    "fat_consumed": 15.895,
    "protein_consumed": 8.585,
    "meal_type": "lunch",
    "logged_at": "2026-07-11T12:30:00+08:00"
  }
}
```
> Nilai nutrisi sudah dihitung berdasarkan porsi: `nutrisi_per_100g × portion / 100`.

---

### GET `/logs?limit=20`
Ambil log makanan terbaru.

**Query Param:** `limit` opsional, default 20.

**Response `200`:**
```json
{
  "success": true,
  "message": "Log berhasil diambil",
  "data": [
    {
      "id": 12,
      "food_name": "Indomie Goreng",
      "sugar_consumed": 2.975,
      "calories_consumed": 385.05,
      "meal_type": "lunch",
      "logged_at": "2026-07-11T12:30:00+08:00"
    }
  ]
}
```

---

### GET `/logs/summary?date=2026-07-11`
Ringkasan nutrisi harian. Kalau `date` tidak diisi, default hari ini.

**Response `200`:**
```json
{
  "success": true,
  "message": "Daily summary berhasil diambil",
  "data": {
    "date": "2026-07-11",
    "total_sugar_g": 18.5,
    "total_calories_kcal": 1450.0,
    "total_carbs_g": 200.3,
    "total_fat_g": 45.1,
    "total_protein_g": 62.4,
    "daily_sugar_target_g": 20.0,
    "sugar_percentage": 92.5,
    "logs": [ ... ]
  }
}
```
> `sugar_percentage` = (total_sugar / target) × 100. Di atas 100% = sudah melewati target.

---

### DELETE `/logs/:id`
Hapus log makanan. Hanya bisa hapus log milik sendiri.

**Response `200`:**
```json
{ "success": true, "message": "Log berhasil dihapus" }
```

**Error `404`:** ID tidak ditemukan atau bukan milik user yang login.

---


## 5. Doctors

### GET `/doctors`
Daftar semua dokter yang tersedia. **Tidak perlu auth.**

**Response `200`:**
```json
{
  "success": true,
  "message": "Daftar dokter",
  "data": [
    {
      "id": 1,
      "user_id": 3,
      "specialization": "Endokrinologi",
      "license_number": "SIP-12345",
      "bio": "Spesialis diabetes dan gangguan metabolik dengan pengalaman 10 tahun.",
      "consultation_fee": 150000,
      "deposit_amount": 50000,
      "is_available": true,
      "wallet_address": "0xAbCd...",
      "user": { "name": "Dr. Andi Pratama", "email": "andi@gluko.com" }
    }
  ]
}
```

---

### GET `/doctors/:id`
Detail satu dokter. **Tidak perlu auth.**

---

## 6. Consultations (Patient)

> 🔒 Patient only.

### POST `/consultations`
Buat booking konsultasi ke dokter. Response akan sertakan `deposit_amount` yang harus dibayar ke escrow.

**Request:**
```json
{
  "doctor_id": 1,
  "complaint": "Gula darah saya sering tinggi setelah makan, ingin konsultasi",
  "user_wallet_address": "0xUserWalletAddress..."
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Booking berhasil. Silakan bayar DP ke smart contract escrow.",
  "data": {
    "id": 7,
    "user_id": 1,
    "doctor_id": 1,
    "status": "pending",
    "deposit_amount": 50000,
    "complaint": "Gula darah saya sering tinggi...",
    "user_wallet_address": "0xUserWalletAddress...",
    "escrow_tx_hash": null,
    "doctor": { "id": 1, "specialization": "Endokrinologi" }
  }
}
```

---

### POST `/consultations/:id/confirm-payment`
Konfirmasi pembayaran DP ke escrow smart contract. Dipanggil Flutter setelah transaksi on-chain berhasil.

**Request:**
```json
{
  "escrow_tx_hash": "0xTxHashDariBlockchain...",
  "contract_address": "0xSmartContractAddress..."
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "DP dikonfirmasi, konsultasi siap dimulai",
  "data": {
    "id": 7,
    "status": "paid",
    "escrow_tx_hash": "0xTxHashDariBlockchain..."
  }
}
```

---

### GET `/consultations/me`
Riwayat semua konsultasi milik pasien yang login.

**Response `200`:**
```json
{
  "success": true,
  "message": "Riwayat konsultasi kamu",
  "data": [
    {
      "id": 7,
      "status": "paid",
      "deposit_amount": 50000,
      "complaint": "Gula darah saya sering tinggi...",
      "doctor_notes": null,
      "doctor": { "specialization": "Endokrinologi", "user": { "name": "Dr. Andi" } }
    }
  ]
}
```

---

### POST `/consultations/:id/complete`
Pasien konfirmasi konsultasi selesai. Ini memicu release DP dari escrow ke dokter (via smart contract di sisi Flutter/blockchain).

**Response `200`:**
```json
{
  "success": true,
  "message": "Konsultasi selesai. DP akan di-release ke dokter via smart contract.",
  "data": { "id": 7, "status": "completed" }
}
```

---

## 7. Doctor Dashboard

> 🔒 Doctor only. Semua endpoint diawali `/doctor/`.

### POST `/doctor/profile`
Setup atau update profil dokter. Wajib diisi setelah register sebagai dokter.

**Request:**
```json
{
  "specialization": "Endokrinologi",
  "license_number": "SIP-12345",
  "bio": "Spesialis diabetes dengan pengalaman 10 tahun.",
  "consultation_fee": 150000,
  "deposit_amount": 50000,
  "wallet_address": "0xDoctorWalletAddress..."
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Profil dokter berhasil disimpan",
  "data": {
    "id": 1,
    "user_id": 3,
    "specialization": "Endokrinologi",
    "license_number": "SIP-12345",
    "consultation_fee": 150000,
    "deposit_amount": 50000,
    "is_available": true,
    "wallet_address": "0xDoctorWalletAddress..."
  }
}
```

---

### GET `/doctor/profile`
Ambil profil dokter yang sedang login.

---

### PATCH `/doctor/availability`
Toggle ketersediaan dokter untuk menerima pasien.

**Request:**
```json
{ "is_available": false }
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Kamu sekarang tidak tersedia untuk konsultasi"
}
```

---

### GET `/doctor/consultations`
Lihat semua booking pasien yang masuk ke dokter ini.

**Response `200`:**
```json
{
  "success": true,
  "message": "Daftar booking pasien",
  "data": [
    {
      "id": 7,
      "user_id": 1,
      "status": "paid",
      "complaint": "Gula darah saya sering tinggi...",
      "deposit_amount": 50000,
      "escrow_tx_hash": "0xTxHash..."
    }
  ]
}
```

---

### POST `/doctor/consultations/:id/notes`
Dokter tambah catatan/diagnosis setelah konsultasi berlangsung.

**Request:**
```json
{
  "notes": "Pasien menderita resistensi insulin ringan. Saran: kurangi konsumsi karbohidrat sederhana, olahraga rutin 30 menit/hari, kontrol HbA1c setiap 3 bulan."
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Catatan dokter berhasil ditambahkan",
  "data": {
    "id": 7,
    "status": "paid",
    "doctor_notes": "Pasien menderita resistensi insulin ringan...",
    "doctor": { ... }
  }
}
```

---

## Ringkasan Semua Endpoint

| Method | Endpoint | Auth | Role |
|---|---|---|---|
| POST | `/auth/register` | ❌ | - |
| POST | `/auth/login` | ❌ | - |
| GET | `/doctors` | ❌ | - |
| GET | `/doctors/:id` | ❌ | - |
| GET | `/user/me` | ✅ | all |
| PATCH | `/user/me` | ✅ | all |
| GET | `/user/health-profile` | ✅ | all |
| PUT | `/user/health-profile` | ✅ | all |
| POST | `/logs` | ✅ | patient |
| GET | `/logs` | ✅ | patient |
| GET | `/logs/summary` | ✅ | patient |
| DELETE | `/logs/:id` | ✅ | patient |
| POST | `/consultations` | ✅ | patient |
| GET | `/consultations/me` | ✅ | patient |
| POST | `/consultations/:id/confirm-payment` | ✅ | patient |
| POST | `/consultations/:id/complete` | ✅ | patient |
| GET | `/doctor/profile` | ✅ | doctor |
| POST | `/doctor/profile` | ✅ | doctor |
| PATCH | `/doctor/availability` | ✅ | doctor |
| GET | `/doctor/consultations` | ✅ | doctor |
| POST | `/doctor/consultations/:id/notes` | ✅ | doctor |
