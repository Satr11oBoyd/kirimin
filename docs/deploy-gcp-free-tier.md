# Panduan Deploy KIRIMIN ke GCP Always Free Tier ($0/bulan)

Panduan ini disusun agar VM Google Cloud Anda **tetap berada di batas Always Free Tier** (tidak kena tagihan bulanan) sambil tetap kuat menjalankan stack Docker KIRIMIN (Nginx + PHP-FPM + Worker + Scheduler + MySQL 8.4 + Redis).

---

## 1. Syarat Wajib Agar Tetap Always Free ($0)

Saat membuat VM di **Google Cloud Console → Compute Engine → VM instances → Create Instance**, pastikan semua opsi berikut **persis**:

| Pengaturan | Nilai Wajib (Always Free) | Jangan Pilih |
|---|---|---|
| **Region** | `us-west1` (Oregon) **atau** `us-central1` (Iowa) **atau** `us-east1` (South Carolina) | `asia-southeast1` / `asia-southeast2` (berbayar!) |
| **Machine family / type** | **E2 → `e2-micro`** (2 vCPU shared, 1 GB RAM) | `e2-small`, `e2-medium`, dll. |
| **Boot disk OS** | **Ubuntu 24.04 LTS** (x86/64) | Windows Server |
| **Boot disk type** | **Standard persistent disk** (`pd-standard`) | Balanced (`pd-balanced`) / SSD (`pd-ssd`) |
| **Boot disk size** | **30 GB** (maksimal free tier) | > 30 GB |
| **Firewall** | Centang **Allow HTTP traffic** & **Allow HTTPS traffic** | — |
| **Observability / Ops Agent** | Matikan (uncheck) | Ops Agent berbayar jika kuota log/metric lewat |
| **Static External IP** | Gunakan Ephemeral IP bawaan VM (jangan reserve static IP yang tidak terpasang) | Static IP menganggur |

> **Tips Keamanan Tagihan:**  
> Buka **Billing → Budgets & alerts** lalu buat Budget Alert sebesar **$1** (email notif di 50% & 100%) agar Anda langsung tahu jika ada resource berbayar yang tidak sengaja aktif.

---

## 2. Siapkan VM (Swap 2 GB + Docker)

Klik tombol **SSH** pada VM di GCP Console, lalu jalankan perintah berikut:

### A. Tambahkan Swap 2 GB (Wajib untuk `e2-micro` 1 GB RAM)
```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```

### B. Install Docker & Docker Compose Plugin
```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker
docker --version && docker compose version
```

---

## 3. Upload / Clone Project & Deploy

Push repo Anda ke GitHub/GitLab (private atau public), lalu clone di VM:

```bash
git clone <URL_REPO_ANDA> kirimin
cd kirimin
cp .env.gcp.example .env.gcp
nano .env.gcp
```

Edit di `.env.gcp`:
- `APP_URL=http://<EXTERNAL_IP_VM_ANDA>` (atau domain HTTPS Anda jika pakai domain/Cloudflare Tunnel)
- `DB_PASSWORD` dan `DB_ROOT_PASSWORD` (ganti dengan password acak yang kuat)

Lalu bangun dan jalankan stack hemat RAM (`compose.gcp-free.yaml`):

```bash
docker compose -f compose.gcp-free.yaml --env-file .env.gcp up -d --build
```

> Build pertama di `e2-micro` memakan waktu sekitar **5–8 menit** (karena 2 shared vCPU + compile ekstensi PHP & Vite). Setelah selesai, cek statusnya:

```bash
docker compose -f compose.gcp-free.yaml ps
```

Buka `http://<EXTERNAL_IP_VM_ANDA>` di browser untuk membuat akun admin pertama di halaman `/setup`!

---

## 4. Opsional: HTTPS Gratis Tanpa Beli Domain (Cloudflare Tunnel)

Jika ingin URL **HTTPS** yang aman (tidak muncul peringatan *Not Secure* di browser client):

1. Di `.env.gcp`, ubah:
   ```env
   APP_BIND=127.0.0.1
   APP_PORT=8080
   ```
   Lalu jalankan ulang `docker compose -f compose.gcp-free.yaml --env-file .env.gcp up -d`.
2. Di VM, pasang `cloudflared` (atau jalankan sebagai service permanen jika punya domain gratis/murah di Cloudflare):
   ```bash
   curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /tmp/cloudflared
   chmod +x /tmp/cloudflared
   /tmp/cloudflared tunnel --url http://127.0.0.1:8080
   ```
   Setelah dapat URL `https://xxxx.trycloudflare.com`, update `APP_URL` di `.env.gcp` lalu restart container `app`:
   ```bash
   docker compose -f compose.gcp-free.yaml --env-file .env.gcp up -d app
   ```

---

## 5. Batas Pemakaian Free Tier yang Perlu Diingat
- **Outbound Network (Egress)**: Free tier GCP mencakup **1 GB/bulan** egress dari region US ke sebagian besar negara. Untuk demo & testing file kecil/menengah sangat cukup; jika client akan mengunduh file ratusan MB/GB berulang kali, hubungkan **Cloudflare R2** (10 GB gratis, 0 biaya egress) di menu **Settings → Storage**.
- **Jangan pakai ClamAV** di `e2-micro` karena butuh 1,5 GB RAM sendiri.
