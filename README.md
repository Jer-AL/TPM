# Pembelajaran Mini Project 1: HTML, DOM, dan JavaScript

Catatan belajar untuk Mini Project 1 Back End TPM 38: konsep-konsep yang dipakai di proyek dan cara kerjanya.

## Daftar isi

1. [Tugas ini sebenarnya apa?](#1-tugas-ini-sebenarnya-apa)
2. [Struktur proyek dan peran tiap file](#2-struktur-proyek-dan-peran-tiap-file)
3. [Apa itu DOM?](#3-apa-itu-dom)
4. [Dari HTML ke pohon DOM](#4-dari-html-ke-pohon-dom)
5. [Istilah penting](#5-istilah-penting)
6. [Cara JavaScript mengubah DOM](#6-cara-javascript-mengubah-dom)
7. [Apa itu render?](#7-apa-itu-render)
8. [Alur lengkap: menambah barang](#8-alur-lengkap-menambah-barang)
9. [Kenapa textContent, bukan innerHTML?](#9-kenapa-textcontent-bukan-innerhtml)
10. [Validasi: kenapa hanya sederhana?](#10-validasi-kenapa-hanya-sederhana)
11. [Async: simulasi yang melatih pola sungguhan](#11-async-simulasi-yang-melatih-pola-sungguhan)
12. [Bedanya dengan backend sungguhan](#12-bedanya-dengan-backend-sungguhan)
13. [Ringkasan](#13-ringkasan)

---

## 1. Tugas ini sebenarnya apa?

Mini Project 1 adalah **aplikasi web yang seluruhnya berjalan di browser**. Tidak ada server, tidak ada database, dan tidak memakai Express.

| | Mini Project 1 | Backend sungguhan (Week 2) |
| --- | --- | --- |
| Server | Live Server, hanya mengirim file | Express, menjalankan logika |
| Logika berjalan di | Browser user | Server (Node.js) |
| Data tersimpan di | Array di memori, hilang saat refresh | Database, tetap tersimpan |
| Cara menjalankan | Live Server | `node index.js` / `npm run dev` |

Kenapa judulnya "Back End"? Karena tugas ini melatih **cara berpikir backend**: memisahkan data dari tampilan, validasi, async/await, dan `try...catch`. Bedanya, semuanya masih dikerjakan di browser. Minggu depan, logika yang sama dipindahkan ke server sungguhan.

**Live Server bukan backend.** Live Server hanya mengirim file (`index.html`, `.css`, `.js`) ke browser. Setelah file sampai, semua logikanya dijalankan oleh browser.

---

## 2. Struktur proyek dan peran tiap file

```
TPM_BE_MiniProject1_[NAMA]_[KELAS]/
├── index.html
├── css/
│   └── style.css
├── src/
│   ├── data/
│   │   └── state.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── asyncSim.js
│   ├── ui/
│   │   └── render.js
│   └── app.js
├── .gitignore
├── package.json
└── README.md
```

| File | Peran | Mirip apa di Express |
| --- | --- | --- |
| `index.html` | Kerangka halaman: form, label, input, tombol, dan `<ul>` kosong untuk daftar | - |
| `state.js` | Menyimpan dan mengolah data (array) | `repository` |
| `helpers.js` | Validasi input | `validations/` (Zod) |
| `asyncSim.js` | Simulasi proses yang butuh waktu | Query database |
| `render.js` | Menampilkan data ke layar lewat DOM | - (urusan frontend) |
| `app.js` | Penghubung: mendengarkan event dan memanggil file lain | `controller` |
| `package.json` | Identitas proyek. Belum terpakai karena tidak ada dependency, tapi diminta soal dan nanti dipakai di Week 2 | Sama |

Prinsip utamanya:

- **Data hanya diubah di `state.js`.**
- **Tampilan hanya diubah di `render.js`.**
- **`app.js` yang mengatur urutannya.**

---

## 3. Apa itu DOM?

**DOM (Document Object Model)** adalah versi HTML yang sudah dibaca browser dan diubah jadi kumpulan objek, supaya bisa dibaca dan diubah oleh JavaScript.

Bayangkan file HTML seperti **denah rumah** di atas kertas. Denah tidak bisa diubah-ubah sambil ditinggali. Saat browser membuka halaman, browser membangun **rumah sungguhan** dari denah itu: itulah DOM. JavaScript berperan sebagai **tukang** yang bisa menambah kamar, memindah perabot, atau mengecat dinding.

- **HTML** = teks di file, tidak berubah saat aplikasi berjalan.
- **DOM** = hasil bacaan browser, hidup di memori, dan bisa diubah oleh JavaScript.
- Setiap kali DOM diubah, browser langsung memperbarui tampilan di layar.
- Kalau halaman di-refresh, DOM dibangun ulang dari file HTML. Semua perubahan dari JS hilang.

---

## 4. Dari HTML ke pohon DOM

Browser membaca HTML dari atas ke bawah, lalu menyusun setiap tag menjadi satu **objek** yang bersarang seperti pohon keluarga. Contohnya `index.html` ini:

```html
<body>
  <main>
    <h1>Inventaris Barang</h1>

    <form id="item-form">
      <label for="nama">Nama barang</label>
      <input id="nama" type="text">
      <span class="error" id="error-nama"></span>
      ...
      <button type="submit" id="submit-btn">Tambah barang</button>
    </form>

    <h2>Daftar barang</h2>
    <ul id="item-list"></ul>
  </main>
</body>
```

Setelah dibaca browser, pohon DOM-nya seperti ini:

```
document
└── html
    ├── head
    │   └── title
    └── body
        └── main
            ├── h1
            ├── form#item-form
            │   ├── label, input#nama, span#error-nama
            │   ├── label, input#jumlah, span#error-jumlah
            │   ├── label, select#kategori, span#error-kategori
            │   └── button#submit-btn
            ├── h2
            └── ul#item-list   ← masih kosong
```

Cara membacanya:

- `document` adalah akar pohon, pintu masuk JavaScript ke seluruh halaman.
- Garis yang menjorok ke kanan artinya "ada di dalam". `input#nama` ada di dalam `form`, dan `form` ada di dalam `main`.
- Tanda `#` menunjukkan `id`. `input#nama` artinya tag `<input>` dengan `id="nama"`.
- `ul#item-list` masih kosong. Nanti JavaScript yang mengisinya dengan `<li>` setiap ada barang baru.

**Bagian yang bentuknya tetap** (form, label, tombol) ditulis langsung di HTML. **Bagian yang berubah sesuai data** (isi daftar) dibuat oleh JavaScript.

---

## 5. Istilah penting

| Istilah | Artinya | Contoh dari pohon di atas |
| --- | --- | --- |
| Node | Setiap titik di pohon DOM, termasuk tag dan teks | `form`, `h1`, teks "Inventaris Barang" |
| Element | Node yang berasal dari tag HTML | `<input>`, `<button>`, `<ul>` |
| Parent (induk) | Element yang membungkus element lain | `form` adalah parent dari `input#nama` |
| Child (anak) | Element yang ada di dalam element lain | `input#nama` adalah child dari `form` |
| Sibling (saudara) | Element yang punya parent sama | `h1`, `form`, dan `ul` sama-sama child dari `main` |

Saat menambah barang, JavaScript membuat element `<li>` baru lalu menjadikannya **child** dari `ul#item-list`.

---

## 6. Cara JavaScript mengubah DOM

Tiga langkah yang hampir selalu dipakai: **cari** element, **baca atau ubah** isinya, lalu **dengarkan** aksi user.

| Tujuan | Kode | Contoh di Mini Project |
| --- | --- | --- |
| Mencari element | `document.querySelector("#id")` | `document.querySelector("#nama")` |
| Membaca isi input | `element.value` | `namaInput.value` |
| Mengisi input | `element.value = ...` | `namaInput.value = nama` saat Edit |
| Mengubah teks | `element.textContent = ...` | `count.textContent = items.length` |
| Membuat element baru | `document.createElement("tag")` | `document.createElement("li")` |
| Menempel ke pohon | `parent.append(child)` | `list.append(li)` |
| Mengosongkan isi | `element.textContent = ""` | `list.textContent = ""` |
| Mendengarkan aksi user | `element.addEventListener("event", fungsi)` | `form.addEventListener("submit", ...)` |

Contoh kecil yang bisa dicoba di Console browser (F12):

```javascript
const judul = document.querySelector("h1");
judul.textContent = "Judul baru dari JavaScript";

const item = document.createElement("li");
item.textContent = "Pensil x 3";
document.querySelector("#item-list").append(item);
```

---

## 7. Apa itu render?

**Render** artinya **mengubah data menjadi tampilan di layar.**

Data di JavaScript tidak kelihatan oleh user. Array ini hanya hidup di memori:

```javascript
const items = [
    { id: 1, nama: "Pensil", jumlah: 3, kategori: "Alat tulis" },
    { id: 2, nama: "Mouse", jumlah: 1, kategori: "Elektronik" }
];
```

Supaya muncul di halaman, data harus diubah jadi element HTML:

```
DATA (array di memori)              TAMPILAN (di layar)
{ nama: "Pensil", jumlah: 3 }  →   Pensil x 3 (Alat tulis)  [Edit] [Hapus]
{ nama: "Mouse", jumlah: 1 }   →   Mouse x 1 (Elektronik)   [Edit] [Hapus]
```

**Analogi:** data adalah catatan menu di buku kasir, dan render adalah menulis ulang menu itu di papan supaya pembeli bisa membacanya. Kalau ada menu baru, catatan diubah dulu, lalu papan dihapus dan ditulis ulang. Papan mengikuti catatan, bukan sebaliknya.

Di `render.js`:

```javascript
export const renderList = (items, onEdit, onDelete) => {
    list.textContent = "";

    items.forEach(({ id, nama, jumlah, kategori }) => {
        const li = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = `${nama} x ${jumlah} (${kategori})`;
        ...
        list.append(li);
    });
};
```

1. `list.textContent = ""` menghapus papan (mengosongkan daftar lama).
2. `items.forEach(...)` membaca catatan satu per satu.
3. `createElement` dan `textContent` menulis satu baris.
4. `append` menempelkan baris itu ke layar.

**Kenapa harus render ulang?** Karena data dan tampilan terpisah. `addItem()` hanya mengubah array, dan layar belum tahu ada barang baru. Karena itu, setiap kali data berubah, `app.js` memanggil `refresh()` supaya tampilan menyesuaikan:

```
Ubah data (state.js)  →  Render ulang (render.js)  →  Layar ikut berubah
```

---

## 8. Alur lengkap: menambah barang

Saat user mengisi form lalu klik **Tambah barang**:

1. `form.addEventListener("submit", ...)` menangkap klik. `e.preventDefault()` mencegah halaman reload.
2. `namaInput.value` membaca apa yang diketik user.
3. `validateItem()` di `helpers.js` mengecek input. Kalau ada error, `showErrors()` menampilkannya dan proses berhenti.
4. `await simulateSave()` menunggu 1 detik di dalam blok `try`.
5. Kalau berhasil, `addItem()` menyimpan data ke array di `state.js`.
6. `refresh()` memanggil `renderList()`. Daftar lama dikosongkan, lalu setiap barang dibuat ulang dengan `createElement` dan ditempel dengan `append`.
7. Kalau gagal, blok `catch` menampilkan pesan error.

```
User isi form → app.js → helpers.js (validasi)
                      → asyncSim.js (tunggu 1 detik)
                      → state.js (ubah array)
                      → render.js (gambar ulang daftar)
```

Setelah dua barang ditambahkan, bagian bawah pohon DOM berubah jadi:

```
ul#item-list
├── li
│   ├── span        "Pensil x 3 (Alat tulis)"
│   ├── button      "Edit"
│   └── button      "Hapus"
└── li
    ├── span        "Mouse x 1 (Elektronik)"
    ├── button      "Edit"
    └── button      "Hapus"
```

File `index.html` sendiri tidak berubah. Yang berubah hanya DOM di memori browser, itu sebabnya daftar kosong lagi setelah refresh.

---

## 9. Kenapa textContent, bukan innerHTML?

`textContent` selalu menganggap isinya **teks biasa**. `innerHTML` membaca isinya **sebagai HTML**. Bedanya terasa kalau input berasal dari user.

Misalnya user mengetik ini di kolom nama barang:

```html
<img src=x onerror="alert('hack')">
```

| Cara | Hasilnya |
| --- | --- |
| `li.innerHTML = nama` | Browser membuat tag `<img>` sungguhan dan menjalankan script di dalamnya. Ini celah keamanan bernama **DOM-based XSS**. |
| `li.textContent = nama` | Tulisan tampil apa adanya, tanpa dijalankan. Aman. |

Aturannya: **data dari user selalu dimasukkan lewat `textContent`.** Ini juga syarat di soal Mini Project.

---

## 10. Validasi: kenapa hanya sederhana?

1. **Soal hanya meminta validasi dasar**: kolom wajib diisi, jumlah minimal 1, dan pesan error di bawah input.
2. **Validasi di browser bisa diakali.** Kode di browser bisa dilihat dan diubah siapa saja lewat DevTools. Karena itu, validasi frontend fungsinya untuk **kenyamanan user** (user langsung tahu ada yang salah), bukan untuk **keamanan**.
3. **Tidak ada npm package**, jadi validasi ditulis manual dengan `if`, tanpa Zod.

Di aplikasi sungguhan, keduanya dipakai bersamaan:

```
Frontend: validasi ringan  → supaya user cepat tahu kesalahannya
Backend:  validasi ketat   → supaya data yang masuk ke database pasti benar
```

---

## 11. Async: simulasi yang melatih pola sungguhan

**Jedanya pura-pura, tapi cara kerja async-nya sungguhan.**

```javascript
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const simulateSave = async () => {
    await delay(1000);

    if (Math.random() < 0.1) {
        throw new Error("Gagal menyimpan, coba lagi");
    }
};
```

- **Yang pura-pura:** selama 1 detik itu tidak ada yang benar-benar dikerjakan. Error 10% juga dibuat-buat supaya blok `catch` punya kesempatan jalan.
- **Yang sungguhan:** `Promise`, `await`, dan `try...catch` bekerja persis sama seperti saat memanggil API atau database. Selama menunggu, browser tidak macet: user tetap bisa scroll atau mengetik. Inilah arti **non-blocking**.

Di Week 2, pola kodenya sama, hanya yang ditunggu berbeda:

```javascript
await delay(1000);

const res = await fetch("http://localhost:3000/items");

const items = await prisma.item.findMany();
```

Baris pertama dipakai sekarang. Baris kedua dipakai di frontend Week 2 untuk menunggu response server. Baris ketiga dipakai di backend untuk menunggu database.

---

## 12. Bedanya dengan backend sungguhan

Dengan backend sungguhan, backend menyediakan API, lalu frontend memanggilnya dengan `fetch`. Tapi **DOM tetap dipakai di frontend**. Backend hanya mengirim data JSON. Yang menggambar data itu ke layar tetap DOM.

Yang berubah hanya **dari mana data diambil**:

**Sekarang, data dari array:**

```javascript
const refresh = () => {
    const items = getItems();
    renderList(items, handleEdit, handleDelete);
};
```

**Week 2, data dari API:**

```javascript
const refresh = async () => {
    const res = await fetch("http://localhost:3000/items");
    const result = await res.json();
    renderList(result.data, handleEdit, handleDelete);
};
```

`renderList` sama persis di kedua versi.

| | Tanpa BE (sekarang) | Dengan BE (Week 2) |
| --- | --- | --- |
| Menyimpan data | Array di `state.js` | Database lewat Express |
| Validasi | `helpers.js` di browser | Di server (Zod), FE tetap validasi ringan |
| Proses async | `delay()` buatan | `fetch` ke API sungguhan |
| Menampilkan ke layar | DOM di `render.js` | **Tetap DOM** di `render.js` |

Alur lengkapnya nanti:

```
User klik tombol → FE fetch ke API → BE proses dan simpan ke database
→ BE kirim JSON → FE terima → DOM menampilkan ke layar
```

---

## 13. Ringkasan

- Mini Project 1 berjalan sepenuhnya di browser. Live Server hanya mengirim file.
- DOM adalah pohon objek yang dibangun browser dari HTML. JavaScript mengubah pohon itu, dan layar ikut berubah.
- Alur dasar DOM: cari element, baca atau ubah, lalu dengarkan event.
- Render = mengubah data menjadi tampilan. Setiap data berubah, render ulang.
- Data hanya diubah di `state.js`, tampilan hanya di `render.js`, dan `app.js` mengatur urutannya.
- Data dari user masuk lewat `textContent`, bukan `innerHTML`.
- Validasi frontend untuk kenyamanan user. Validasi yang menjaga keamanan ada di backend.
- Async di sini hanya simulasi, tapi pola `async/await` dan `try...catch`-nya sama dengan yang dipakai untuk API dan database.