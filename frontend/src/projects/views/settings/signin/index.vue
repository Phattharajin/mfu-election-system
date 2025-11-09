<template>
  <div class="login-page d-flex flex-column justify-content-center align-items-center" :style="backgroundStyle">
    <div class="overlay"></div>

    <!-- Title -->
    <div class="system-title mt-3">
      <h1 class="title-gradient">Election System</h1>
    </div>

    <!-- Login Cards -->
    <div class="d-flex flex-row flex-wrap justify-content-center align-items-start gap-4" style="position: relative; z-index: 2;">

      <!-- 🧑 Student Login -->
      <div class="login-box small-card text-center">
        <img src="@/assets/logo.svg" alt="Logo" class="logo mb-3" />
        <h4 class="login-title mb-2">Student Login</h4>
        <p class="subtitle mb-3">Login with your Lamduan Mail account</p>

        <div class="text-danger my-2" v-if="loginError && selectedLoginSource === 'student'" style="min-height: 30px;">
          {{ loginError }}
        </div>

        <div
          class="google-btn-container mb-2"
          @click="setSource('student')"
          :style="{ pointerEvents: signingIn ? 'none' : 'auto', opacity: signingIn && selectedLoginSource === 'student' ? 0.6 : 1 }"
        >
          <div id="g-button-student"></div>
        </div>
      </div>

      <!-- 🔧 Admin / Committee Login -->
      <div class="login-box small-card text-center">
        <img src="@/assets/logo.svg" alt="Logo" class="logo mb-3" />
        <h4 class="login-title mb-2">Admin / Committee</h4>
        <p class="subtitle mb-3">Login with MFU Google account</p>

        <div class="text-danger my-2" v-if="loginError && selectedLoginSource === 'admin'" style="min-height: 30px;">
          {{ loginError }}
        </div>

        <div
          class="google-btn-container mb-2"
          @click="setSource('admin')"
          :style="{ pointerEvents: signingIn ? 'none' : 'auto', opacity: signingIn && selectedLoginSource === 'admin' ? 0.6 : 1 }"
        >
          <div id="g-button-admin"></div>
        </div>
      </div>

    </div>

    <!-- แสดง error ช่วยดีบั๊ก ถ้า client id หาย -->
    <div v-if="!clientId" class="text-danger mt-3" style="z-index:2">
      VUE_APP_GOOGLE_CLIENT_ID is missing (check .env and rebuild)
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import '@/assets/css/login.css';

const G_CLIENT_ID = process.env.VUE_APP_GOOGLE_CLIENT_ID;

export default {
  name: 'LoginPage',

  data() {
    return {
      selectedLoginSource: null, // 'student' | 'admin'
      signingIn: false,
      gsiReady: false,
      gsiInitTried: false,
      clientId: G_CLIENT_ID || '',
    };
  },

  computed: {
    ...mapState('auth', ['loginError']),
    backgroundStyle() {
      return {
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
      };
    },
  },

  methods: {
    ...mapActions('auth', ['signInWithGoogle']),

    setSource(src) {
      if (this.selectedLoginSource !== src) {
        this.$store.commit('auth/SET_LOGIN_ERROR', '');
      }
      this.selectedLoginSource = src;
    },

    async onGoogleResponse(response) {
      const token = response?.credential;
      if (!token) {
        console.error('No Google credential returned.');
        return;
      }
      if (!this.selectedLoginSource) {
        this.$store.commit('auth/SET_LOGIN_ERROR', 'Please choose a login type.');
        return;
      }
      try {
        this.signingIn = true;
        await this.signInWithGoogle({ token, loginSource: this.selectedLoginSource });
      } finally {
        this.signingIn = false;
      }
    },

    async initGSI() {
      // ป้องกันเรียกซ้ำ
      if (this.gsiInitTried) return;
      this.gsiInitTried = true;

      // ตรวจค่าที่จำเป็น
      if (!this.clientId) {
        console.error('[GSI] Missing VUE_APP_GOOGLE_CLIENT_ID at build time.');
        return;
      }

      // รอ DOM ให้ปุ่มอยู่แน่ ๆ
     await this.$nextTick();


      const googleId = window.google?.accounts?.id;
      if (!googleId) {
        // ยังโหลดสคริปต์ไม่ทัน ให้ retry
        console.warn('[GSI] google.accounts.id not ready. retry in 600ms');
        this.gsiInitTried = false;
        setTimeout(this.initGSI, 600);
        return;
      }

      googleId.initialize({
        client_id: this.clientId,
        callback: this.onGoogleResponse,
      });

      // กัน render ซ้ำ: เคลียร์ปุ่มเดิมก่อน
      const elStudent = document.getElementById('g-button-student');
      const elAdmin   = document.getElementById('g-button-admin');
      if (elStudent) elStudent.innerHTML = '';
      if (elAdmin)   elAdmin.innerHTML   = '';

      googleId.renderButton(elStudent, { theme: 'outline', size: 'large', width: '100%' });
      googleId.renderButton(elAdmin,   { theme: 'outline', size: 'large', width: '100%' });

      this.gsiReady = true;
      console.info('[GSI] initialized with client_id:', this.clientId);
    },
  },

  async mounted() {
    console.info('[Build ENV] VUE_APP_GOOGLE_CLIENT_ID:', this.clientId || '(undefined)');
    console.info('[Build ENV] VUE_APP_API_BASE:', process.env.VUE_APP_API_BASE || '(undefined)');
    this.initGSI();
  },
};
</script>

<style scoped>
.small-card {
  width: 320px;
  padding: 24px 20px;
  border-radius: 16px;
  background: #ffffffee;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
}
.logo { width: 56px; height: 56px; }
.login-title { font-weight: 700; }
.subtitle { color: #666; font-size: 0.95rem; }
.system-title .title-gradient {
  background: linear-gradient(90deg, #ef476f, #0077ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.overlay {
  position: absolute; inset: 0; background: radial-gradient(ellipse at center,#f0f4ff 0%,#ffffff 60%);
  z-index: 1; opacity: .6;
}
.google-btn-container { min-height: 44px; }
</style>
