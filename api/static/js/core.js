/* =============================================
   INKWELL — CORE.JS
   Global state, DB, Auth, Router, Utilities
   ============================================= */

// =============================================
// DATABASE (localStorage)
// =============================================
const DB = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  users()   { return this.get('iw_users') || []; },
  posts()   { return this.get('iw_posts') || []; },
  me()      { return this.get('iw_me'); },
  setMe(u)  { this.set('iw_me', u); },
  saveUsers(u) { this.set('iw_users', u); },
  savePosts(p) { this.set('iw_posts', p); },
};

// =============================================
// SEED DATA
// =============================================
function seedData() {
  if (DB.posts().length) return;

  const posts = [
    {
      id: 'p1', featured: true,
      title: 'Vite 6.0 — Yangi Avlod Build Tool',
      subtitle: 'Zamonaviy frontend qurilishi: Vite qanday qilib barcha raqobatchilarini ortda qoldirdi.',
      tag: 'Texnologiya', emoji: '⚡',
      author: 'Akbar Toshmatov', authorId: 'admin',
      date: '2025-01-15', views: 3240, likes: [], comments: [],
      videoUrl: '',
      content: `# Vite 6.0 — Frontend Qurilishining Yangi Davri

**Vite** (frantsuzcha "tez" ma'nosida) — Evan You tomonidan yaratilgan va hozir eng ko'p ishlatiladigan frontend build tooli.

## Nima uchun Vite shu qadar mashhur?

Webpack va Parcel kabi eski toollardan farqli o'laroq, Vite **native ES modullaridan** foydalanadi. Bu nimani anglatadi?

> "Vite development serverni 100ms dan kamroq vaqtda ishga tushiradi. Bu Webpack'ning bir necha soniyasiga nisbatan amalda bir lahzalik."

## O'rnatish

\`\`\`bash
npm create vite@latest my-project -- --template react-ts
cd my-project
npm install
npm run dev
\`\`\`

## Asosiy Xususiyatlar

### 1. Lightning Fast HMR

Hot Module Replacement shunday tez ishlaydi — kod o'zgartirganingizda brauzer deyarli darhol yangilanadi.

### 2. Native TypeScript Qo'llab-quvvatlash

\`\`\`typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': '/src' }
  },
  build: {
    target: 'esnext',
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        }
      }
    }
  }
})
\`\`\`

### 3. Plugin Ekotizimi

Vite uchun yuzlab pluginlar mavjud:

| Plugin | Maqsad |
|--------|--------|
| @vitejs/plugin-react | React JSX transform |
| vite-plugin-pwa | Progressive Web App |
| vite-imagetools | Rasm optimallashtirish |
| @unocss/vite | Atomic CSS |

## Webpack bilan Taqqoslash

Katta loyihalarda Vite **30-70x** tezroq ishga tushadi. Production build ham sezilarli darajada tezroq.

## Xulosa

Vite zamonaviy web dasturlashda de-facto standartga aylandi. Yangi loyiha boshlasangiz — Vite tanlang, afsusonmaysiz!`
    },
    {
      id: 'p2', featured: true,
      title: 'CSS Grid va Flexbox — Mutaxassis Bo\'lish',
      subtitle: 'Zamonaviy CSS layout tizimlari: qaysi birini qachon ishlatish kerak va amaliy misollar.',
      tag: 'Dizayn', emoji: '🎨',
      author: 'Malika Yusupova', authorId: 'admin2',
      date: '2025-01-18', views: 1890, likes: [], comments: [
        { id: 'c1', author: 'Jamshid', authorId: 'u1', text: 'Juda foydali maqola, CSS Grid haqida yangi narsalar o\'rgandim!', date: '2025-01-19', likes: [] }
      ],
      videoUrl: '',
      content: `# CSS Grid va Flexbox — Haqiqiy Farq

Ko'pchilik dasturchilar bu ikkisini aralashtirib yuboradi. Keling, aniq bir marta hal qilaylik.

## Flexbox: Bir O'lchamli Layout

Flexbox **bir yo'nalishda** (gorizontal yoki vertikal) elementlarni joylashtiradi.

\`\`\`css
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* Responsive card row */
.card-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.card-row > * {
  flex: 1 1 280px; /* grow, shrink, basis */
}
\`\`\`

## CSS Grid: Ikki O'lchamli Layout

Grid **ikki yo'nalishda** bir vaqtda ishlaydi — bu uning kuchli tomoni.

\`\`\`css
/* Dashboard layout */
.dashboard {
  display: grid;
  grid-template-areas:
    "sidebar header header"
    "sidebar main    main"
    "sidebar footer  footer";
  grid-template-columns: 260px 1fr 1fr;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
}

.sidebar  { grid-area: sidebar; }
.header   { grid-area: header; }
.main     { grid-area: main; }
.footer   { grid-area: footer; }
\`\`\`

## Auto-fit vs Auto-fill

\`\`\`css
/* Auto-fit: bo'sh joyni to'ldiradi */
.grid-fit {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

/* Auto-fill: bo'sh ustunlarni saqlaydi */
.grid-fill {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}
\`\`\`

> **Qoida**: Bir yo'nalish → Flexbox. Ikki yo'nalish → Grid. Amalda ikkalasini birga ishlating.

## Masonry Layout (CSS bilan)

\`\`\`css
.masonry {
  columns: 3 280px;
  column-gap: 20px;
}
.masonry-item {
  break-inside: avoid;
  margin-bottom: 20px;
}
\`\`\`

## Xulosa

Flexbox va Grid bir-birining raqobatchisi emas, to'ldiruvchisi. Ikkalasini mukammal bilsangiz — har qanday layoutni yaratishingiz mumkin!`
    },
    {
      id: 'p3', featured: false,
      title: 'HLS Streaming — Professional Video Integratsiya',
      subtitle: 'hls.js kutubxonasi bilan professional video streaming yechimi. Adaptive bitrate, live stream va ko\'p format qo\'llab-quvvatlash.',
      tag: 'Video', emoji: '🎬',
      author: 'Akbar Toshmatov', authorId: 'admin',
      date: '2025-01-20', views: 2156, likes: [], comments: [],
      videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      content: `# HLS Video Streaming — To'liq Qo'llanma

**HTTP Live Streaming (HLS)** — Apple tomonidan 2009-yilda yaratilgan, hozir sanoat standarti bo'lgan video streaming protokoli.

## Qanday Ishlaydi?

\`\`\`
Video fayl → ffmpeg → .ts segmentlar + .m3u8 playlist → CDN → Klient
\`\`\`

Har bir segment 2-10 soniyalik bo'lak. Klient internet tezligiga qarab sifatni avtomatik tanlaydi — bu **Adaptive Bitrate (ABR)** deyiladi.

## hls.js Integratsiyasi

\`\`\`javascript
import Hls from 'hls.js';

class VideoPlayer {
  constructor(videoEl, streamUrl) {
    this.video = videoEl;
    this.url   = streamUrl;
    this.hls   = null;
  }

  init() {
    if (Hls.isSupported()) {
      this.hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
      });
      this.hls.loadSource(this.url);
      this.hls.attachMedia(this.video);

      this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log('Manifest yuklandi, oynash mumkin');
      });

      this.hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) this.handleFatalError(data.type);
      });
    } else if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS qo'llab-quvvatlaydi
      this.video.src = this.url;
    }
  }

  handleFatalError(type) {
    if (type === Hls.ErrorTypes.NETWORK_ERROR) {
      this.hls.startLoad(); // Qayta urinish
    } else if (type === Hls.ErrorTypes.MEDIA_ERROR) {
      this.hls.recoverMediaError();
    } else {
      this.hls.destroy();
    }
  }

  destroy() {
    if (this.hls) this.hls.destroy();
  }
}

// Ishlatish
const player = new VideoPlayer(
  document.getElementById('my-video'),
  'https://example.com/stream/index.m3u8'
);
player.init();
\`\`\`

## ffmpeg bilan Stream Tayyorlash

\`\`\`bash
ffmpeg -i input.mp4 \\
  -profile:v baseline -level 3.0 \\
  -start_number 0 \\
  -hls_time 10 \\
  -hls_list_size 0 \\
  -f hls output.m3u8
\`\`\`

## Multi-Quality Stream

\`\`\`bash
# 1080p, 720p, 480p — uchta sifat
ffmpeg -i input.mp4 \\
  -map 0:v -map 0:a -map 0:v -map 0:a -map 0:v -map 0:a \\
  -b:v:0 5000k -maxrate:v:0 5350k -bufsize:v:0 7500k \\
  -b:v:1 2800k -maxrate:v:1 2996k -bufsize:v:1 4200k \\
  -b:v:2 1400k -maxrate:v:2 1498k -bufsize:v:2 2100k \\
  -f hls -hls_time 6 \\
  -var_stream_map "v:0,a:0 v:1,a:1 v:2,a:2" \\
  stream_%v/index.m3u8
\`\`\`

## Quyida JONLI TEST STREAM ko'rishingiz mumkin:`
    },
    {
      id: 'p4', featured: false,
      title: 'TypeScript 5.4 — Yangi Imkoniyatlar',
      subtitle: 'TypeScript oxirgi versiyasidagi eng muhim yangiliklar va professional patterns.',
      tag: 'Dasturlash', emoji: '💎',
      author: 'Sardor Nazarov', authorId: 'admin3',
      date: '2025-01-22', views: 987, likes: [], comments: [],
      videoUrl: '',
      content: `# TypeScript 5.4 — Professional Patterns

TypeScript statik tip tekshiruvi orqali JavaScript dasturlarini yanada ishonchli qiladi.

## Yangi \`NoInfer<T>\` Utility Type

\`\`\`typescript
// Oldin — chalkash xato
function createStrict<T>(items: T[], fallback: T): T {
  return items[0] ?? fallback;
}
createStrict(['a', 'b'], 0); // Xato yo'q, lekin mantiqiy xato bor

// TypeScript 5.4 bilan
function createStrict<T>(items: T[], fallback: NoInfer<T>): T {
  return items[0] ?? fallback;
}
createStrict(['a', 'b'], 0); // ✗ Type error! 0 is not string
\`\`\`

## Preserved Narrowing in Closures

\`\`\`typescript
function processUser(user: User | null) {
  if (!user) return;
  
  // TypeScript 5.4+ bu closureda ham user ni User deb biladi
  const getName = () => user.name; // Ilgari: user might be null
  
  return getName();
}
\`\`\`

## Advanced Generic Patterns

\`\`\`typescript
// Builder pattern
class QueryBuilder<T extends Record<string, unknown>> {
  private conditions: Partial<T> = {};
  
  where<K extends keyof T>(key: K, value: T[K]): this {
    this.conditions[key] = value;
    return this;
  }
  
  build(): Partial<T> {
    return { ...this.conditions };
  }
}

interface User {
  name: string;
  age: number;
  role: 'admin' | 'user';
}

const query = new QueryBuilder<User>()
  .where('role', 'admin')  // ✓ Only 'admin' | 'user' allowed
  .where('age', 25)        // ✓ Only number allowed
  .build();
\`\`\`

## Discriminated Unions

\`\`\`typescript
type ApiResponse<T> =
  | { status: 'success'; data: T; }
  | { status: 'error';   error: string; code: number; }
  | { status: 'loading'; }

function handleResponse<T>(res: ApiResponse<T>) {
  switch (res.status) {
    case 'success': return res.data;        // T
    case 'error':   throw new Error(res.error); // string
    case 'loading': return null;
  }
}
\`\`\`

TypeScript bilan kod yanada aniq, xatolarni erta topasiz va refactoring oson bo'ladi!`
    },
    {
      id: 'p5', featured: false,
      title: 'React Query v5 — Server State Masteri',
      subtitle: 'TanStack Query bilan server state boshqarish: caching, invalidation, optimistic updates.',
      tag: 'Dasturlash', emoji: '⚛️',
      author: 'Akbar Toshmatov', authorId: 'admin',
      date: '2025-01-25', views: 1340, likes: [], comments: [],
      videoUrl: '',
      content: `# React Query v5 — Server State Management

TanStack Query (React Query) server state boshqarishning eng qulay usuli.

## O'rnatish

\`\`\`bash
npm install @tanstack/react-query @tanstack/react-query-devtools
\`\`\`

## Setup

\`\`\`tsx
// main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 daqiqa
      retry: 2,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}
\`\`\`

## useQuery — Ma'lumot Olish

\`\`\`tsx
interface Post {
  id: number
  title: string
  body: string
}

function Posts() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['posts'],
    queryFn: (): Promise<Post[]> =>
      fetch('/api/posts').then(r => r.json()),
    staleTime: 10_000,
  })

  if (isLoading) return <Spinner />
  if (isError) return <Error message={error.message} />

  return (
    <ul>
      {data.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
\`\`\`

## useMutation — Ma'lumot Yozish

\`\`\`tsx
function CreatePost() {
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: (newPost: Omit<Post, 'id'>) =>
      fetch('/api/posts', {
        method: 'POST',
        body: JSON.stringify(newPost),
      }).then(r => r.json()),
    
    // Optimistic update
    onMutate: async (newPost) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] })
      const previous = queryClient.getQueryData(['posts'])
      queryClient.setQueryData(['posts'], (old: Post[]) => [
        ...old, { ...newPost, id: Date.now() }
      ])
      return { previous }
    },
    
    onError: (err, _, context) => {
      queryClient.setQueryData(['posts'], context?.previous)
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
  
  return (
    <button onClick={() => mutation.mutate({ title: 'Yangi post', body: '...' })}>
      {mutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
    </button>
  )
}
\`\`\`

React Query bilan server state boshqarish shu qadar oson bo'ladi!`
    },
    {
      id: 'p6', featured: false,
      title: 'Hayotda Muvaffaqiyat — 1% Qoidasi',
      subtitle: 'Har kuni ozgina yaxshilanish — yil oxirida hayratlanarli natijalar. James Clear\'s Atomic Habits asosida.',
      tag: 'Hayot', emoji: '🌱',
      author: 'Nilufar Rashidova', authorId: 'admin4',
      date: '2025-01-28', views: 4210, likes: [], comments: [
        { id: 'c2', author: 'Botir', authorId: 'u2', text: 'Bu maqolani o\'qiganimdan keyin ertalab erta turishni boshladim. Rahmat!', date: '2025-01-29', likes: ['u3'] }
      ],
      videoUrl: '',
      content: `# Muvaffaqiyatning Matematik Formulasi

Muvaffaqiyat sehrli narsa emas. Bu **kichik, izchil harakatlarning** natijasi.

## 1% Qoidasi

> Agar har kuni 1% yaxshilansangiz, 365 kunda **37.78 baravar** yaxshilangan bo'lasiz.
> Agar har kuni 1% yomonlashsangiz, yil oxirida **0.03** ga tushib qolasiz.

\`\`\`
1.01^365 = 37.78  (Har kuni 1% yaxshilanish)
0.99^365 = 0.03   (Har kuni 1% yomonlashish)
\`\`\`

Bu raqamlar hayratlanarli darajada farq qiladi!

## Identifikatsiya — Kimsan?

James Clear o'zining "Atomic Habits" kitobida eng muhim savol: **Sen kimsan?**

| Eski fikrlash | Yangi fikrlash |
|---------------|----------------|
| Men sport qilmoqchi | Men sportchi odamman |
| Men kitob o'qimoqchi | Men kitobxonman |
| Men yozmoqchi | Men yozuvchiman |

Harakat o'zgarishdan oldin **identifikatsiya** o'zgarishi kerak.

## To'rtta Qonun

### 1. Ko'rinishi qulay bo'lsin (Make it obvious)
Kitob o'qimoqchi bo'lsangiz, kitobni ko'zga ko'rinadigan joyga qo'ying.

### 2. Jozibali bo'lsin (Make it attractive)
Mashq qilish bilan sevimli podkastni birlashtiring.

### 3. Oson bo'lsin (Make it easy)
Boshida 2 daqiqa qoida: har qanday odat 2 daqiqadan boshlaydi.

### 4. Qoniqarli bo'lsin (Make it satisfying)
Odatlarni bajarganingizdan keyin o'zingizni mukofotlang.

## Atrof-muhit Dizayni

> "Biz irodamiz kuchli odamlar emasmiz, biz yaxshi muhit yaratgan odamlarmiz."

Agar har kuni suv ichmoqchi bo'lsangiz — suvni ko'z oldingizga qo'ying. Telefon ko'p ishlatayotgan bo'lsangiz — uni boshqa xonaga qo'ying.

## Xulosa

Bugun bitta kichik qadam qo'ying. Faqat bitta. Ertaga yana bitta. Bu — yilning oxirida siz kim bo'lishingizni belgilaydi.`
    }
  ];
  DB.savePosts(posts);
  DB.saveUsers([
    { id: 'admin', name: 'Akbar Toshmatov', email: 'akbar@inkwell.uz', password: 'admin123', verified: true, bio: 'Senior Frontend Developer. React, TypeScript va UI/UX enthusiast.', joined: '2024-06-01' },
    { id: 'admin2', name: 'Malika Yusupova', email: 'malika@inkwell.uz', password: 'test123', verified: true, bio: 'UI/UX Designer & CSS aficionado.', joined: '2024-07-15' },
  ]);
}

// =============================================
// STATE
// =============================================
const APP = {
  page: 'home',
  pendingReg: null,
  otpCode: null,
  otpTimer: null,
  filterTag: 'Barchasi',
  selectedTags: [],
};

// =============================================
// TOAST
// =============================================
function toast(msg, type = 'default', dur = 3000) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${msg}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('toast-exit');
    setTimeout(() => el.remove(), 300);
  }, dur);
}

// =============================================
// THEME
// =============================================
function initTheme() {
  const saved = localStorage.getItem('iw_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
}
function toggleTheme() {
  const curr = document.documentElement.getAttribute('data-theme');
  const next = curr === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('iw_theme', next);
  updateThemeIcon(next);
}
function updateThemeIcon(theme) {
  const el = document.getElementById('theme-icon');
  if (!el) return;
  el.innerHTML = theme === 'dark'
    ? `<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>`
    : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
}

// =============================================
// AUTH UI
// =============================================
function updateAuthUI() {
  const me = DB.me();
  const gEl = document.getElementById('guest-btns');
  const uEl = document.getElementById('user-btns');
  if (!gEl || !uEl) return;
  gEl.style.display = me ? 'none' : 'flex';
  uEl.style.display = me ? 'flex' : 'none';
  if (me) {
    const av = document.getElementById('nav-avatar');
    const mn = document.getElementById('menu-name');
    const me2 = document.getElementById('menu-email');
    if (av) av.textContent = me.name[0].toUpperCase();
    if (mn) mn.textContent = me.name;
    if (me2) me2.textContent = me.email;
  }
}

// =============================================
// MODAL SYSTEM
// =============================================
function openModal(id) {
  closeAllModals();
  const el = document.getElementById(`modal-${id}`);
  if (el) { el.classList.add('open'); }
  if (id === 'otp') startOTPTimer();
}
function closeModal(id) {
  const el = document.getElementById(`modal-${id}`);
  if (el) el.classList.remove('open');
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

// =============================================
// AUTH LOGIC
// =============================================
function doLogin() {
  const email = document.getElementById('login-email')?.value.trim();
  const pass  = document.getElementById('login-pass')?.value;
  const alert = document.getElementById('login-alert');
  clearAlert('login-alert');
  if (!email || !pass) { showAlert('login-alert', 'Barcha maydonlarni to\'ldiring'); return; }
  const users = DB.users();
  const user = users.find(u => u.email === email && u.password === pass);
  if (!user) { showAlert('login-alert', 'Email yoki parol noto\'g\'ri'); return; }
  if (!user.verified) { showAlert('login-alert', 'Emailingiz tasdiqlanmagan'); return; }
  DB.setMe(user);
  closeAllModals();
  updateAuthUI();
  toast(`Xush kelibsiz, ${user.name}! 🎉`, 'success');
  if (typeof onAuthChange === 'function') onAuthChange();
}

function doRegister() {
  const name  = document.getElementById('reg-name')?.value.trim();
  const email = document.getElementById('reg-email')?.value.trim();
  const pass  = document.getElementById('reg-pass')?.value;
  clearAlert('reg-alert');
  if (!name || !email || !pass) { showAlert('reg-alert', 'Barcha maydonlarni to\'ldiring'); return; }
  if (pass.length < 6) { showAlert('reg-alert', 'Parol kamida 6 ta belgi bo\'lishi kerak'); return; }
  const users = DB.users();
  if (users.find(u => u.email === email)) { showAlert('reg-alert', 'Bu email allaqachon ro\'yxatda'); return; }
  APP.pendingReg = { name, email, pass };
  APP.otpCode = String(Math.floor(100000 + Math.random() * 900000));
  console.log('%c🔐 OTP Kod: ' + APP.otpCode, 'background:#bf4317;color:#fff;padding:6px 12px;border-radius:6px;font-size:16px;font-weight:bold');
  document.getElementById('otp-email-hint')?.let?.(el => el.textContent = email);
  const hint = document.getElementById('otp-email-hint');
  if (hint) hint.textContent = email;
  toast('📧 OTP kod browser konsolida (F12)', 'default', 5000);
  openModal('otp');
}

function verifyOTP() {
  const inputs = document.querySelectorAll('.otp-cell');
  const entered = [...inputs].map(i => i.value).join('');
  clearAlert('otp-alert');
  if (entered.length < 6) { showAlert('otp-alert', '6 raqamli kodni to\'liq kiriting'); return; }
  if (entered !== APP.otpCode) { showAlert('otp-alert', 'Noto\'g\'ri kod. Iltimos qayta urinib ko\'ring'); return; }
  const users = DB.users();
  const newUser = {
    id: 'u' + Date.now(),
    name: APP.pendingReg.name,
    email: APP.pendingReg.email,
    password: APP.pendingReg.pass,
    bio: 'INKWELL blog foydalanuvchisi',
    verified: true,
    joined: new Date().toLocaleDateString('uz-UZ'),
  };
  users.push(newUser);
  DB.saveUsers(users);
  DB.setMe(newUser);
  clearInterval(APP.otpTimer);
  closeAllModals();
  updateAuthUI();
  toast(`Xush kelibsiz, ${newUser.name}! 🎊`, 'success');
  if (typeof onAuthChange === 'function') onAuthChange();
}

function logout() {
  DB.setMe(null);
  updateAuthUI();
  toast('Tizimdan chiqildi', 'default');
  if (typeof onLogout === 'function') onLogout();
}

// OTP Input navigation
function otpKeyUp(el, idx) {
  const cells = document.querySelectorAll('.otp-cell');
  el.classList.toggle('filled', !!el.value);
  if (el.value && idx < 5) cells[idx + 1].focus();
  const val = [...cells].map(i => i.value).join('');
  if (val.length === 6) setTimeout(verifyOTP, 200);
}
function otpKeyDown(e, idx) {
  const cells = document.querySelectorAll('.otp-cell');
  if (e.key === 'Backspace' && !cells[idx].value && idx > 0) cells[idx - 1].focus();
}
function startOTPTimer() {
  let t = 60;
  const el = document.getElementById('otp-timer');
  clearInterval(APP.otpTimer);
  if (el) el.textContent = t;
  APP.otpTimer = setInterval(() => {
    t--;
    if (el) el.textContent = t;
    if (t <= 0) clearInterval(APP.otpTimer);
  }, 1000);
}

// =============================================
// HELPERS
// =============================================
function showAlert(id, msg) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = `<div class="alert alert-error">${msg}</div>`;
}
function clearAlert(id) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = '';
}

function formatDate(d) {
  try {
    return new Date(d).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return d; }
}

function tagEmoji(t) {
  return { Texnologiya: '⚡', Dizayn: '🎨', Video: '🎬', Dasturlash: '💻', Hayot: '🌱', Boshqa: '📝' }[t] || '📝';
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function toggleLike(postId, rerenderFn) {
  const me = DB.me();
  if (!me) { openModal('login'); return false; }
  const posts = DB.posts();
  const p = posts.find(x => x.id === postId);
  if (!p) return false;
  const idx = p.likes.indexOf(me.id);
  if (idx > -1) { p.likes.splice(idx, 1); }
  else { p.likes.push(me.id); toast('❤️ Yoqdi!'); }
  DB.savePosts(posts);
  if (typeof rerenderFn === 'function') rerenderFn();
  return true;
}

// =============================================
// SCROLL UTILS
// =============================================
function initScrollTop() {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// =============================================
// DROPDOWN TOGGLE
// =============================================
function toggleDropdown(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.toggle('open');
}
document.addEventListener('click', e => {
  if (!e.target.closest('.dropdown')) {
    document.querySelectorAll('.dropdown-menu').forEach(m => m.classList.remove('open'));
  }
  if (e.target.classList.contains('modal-overlay')) closeAllModals();
});

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  seedData();
  initTheme();
  updateAuthUI();
  initScrollTop();
});
