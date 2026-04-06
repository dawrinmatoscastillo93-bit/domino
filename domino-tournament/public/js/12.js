class DominoAdmin {
  constructor() {
    this.tournamentType = 'individual';
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkAuth();
  }

  bindEvents() {
    document.getElementById('login-form').onsubmit = (e) => {
      e.preventDefault();
      this.login();
    };
    
    document.getElementById('logout-btn').onclick = () => window.auth.signOut();
    document.getElementById('add-participante').onclick = () => this.addParticipante();
    document.getElementById('generate-round').onclick = () => this.generateRound();
    document.getElementById('reset-tournament').onclick = () => this.resetTournament();
  }

  checkAuth() {
    window.auth.onAuthStateChanged(async (user) => {
      console.log('🔍 User:', user ? user.email : 'null');
      
      if (user) {
        console.log('🔍 Verificando admin...');
        
        try {
          const adminDoc = await window.db.collection('admin').doc(user.uid).get();
          console.log('🔍 Admin doc exists:', adminDoc.exists);
          console.log('🔍 Admin data:', adminDoc.data());
          
          if (adminDoc.exists) {
            // MOSTRAR DASHBOARD
            const loginScreen = document.getElementById('login-screen');
            const adminDashboard = document.getElementById('admin-dashboard');
            const userEmail = document.getElementById('user-email');
            
            console.log('🔍 Elements:', {loginScreen, adminDashboard, userEmail});
            
            if (loginScreen) loginScreen.style.display = 'none';
            if (adminDashboard) adminDashboard.style.display = 'block';
            if (userEmail) userEmail.textContent = user.email;
            
            console.log('✅ Dashboard debería aparecer');
            this.loadPlayers();
          } else {
            console.log('❌ No admin');
            alert('❌ No eres administrador');
            window.auth.signOut();
          }
        } catch (error) {
          console.error('❌ Admin check error:', error);
        }
      }
    });
  }

  async login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');
    
    try {
      await window.auth.signInWithEmailAndPassword(email, password);
    } catch (error) {
      errorEl.textContent = error.message;
    }
  }

  setTournamentType(type) {
    this.tournamentType = type;
    document.getElementById('current-type').textContent = 
      type === 'pareja' ? 'Parejas' : 'Individual';
    
    // Mostrar/ocultar inputs
    document.getElementById('individual-inputs').classList.toggle('hidden', type === 'pareja');
    document.getElementById('pareja-inputs').classList.toggle('hidden', type === 'individual');
    document.getElementById('panel-title').textContent = 
      type === 'pareja' ? '👫 Parejas' : '👤 Jugadores Individuales';
  }

  async addParticipante() {
    if (this.tournamentType === 'individual') {
      const nombre = document.getElementById('new-player-name').value.trim();
      const equipo = document.getElementById('new-player-team').value.trim();
      
      if (!nombre) return alert('Nombre requerido');
      
      await window.db.collection('participantes').add({
        tipo: 'individual',
        nombre,
        equipo: equipo || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      
      document.getElementById('new-player-name').value = '';
      document.getElementById('new-player-team').value = '';
      
    } else { // pareja
      const j1 = document.getElementById('pareja-jugador1').value.trim();
      const j2 = document.getElementById('pareja-jugador2').value.trim();
      const equipo = document.getElementById('pareja-equipo').value.trim();
      
      if (!j1 || !j2) return alert('Ambos jugadores requeridos');
      
      await window.db.collection('participantes').add({
        tipo: 'pareja',
        jugador1: j1,
        jugador2: j2,
        nombre: `${j1} / ${j2}`,
        equipo: equipo || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      
      document.getElementById('pareja-jugador1').value = '';
      document.getElementById('pareja-jugador2').value = '';
      document.getElementById('pareja-equipo').value = '';
    }
  }

  loadParticipantes() {
    window.db.collection('participantes')
      .orderBy('createdAt', 'desc')
      .onSnapshot((snapshot) => {
        const container = document.getElementById('participantes-list');
        container.innerHTML = snapshot.docs.map(doc => {
          const data = doc.data();
          const display = data.tipo === 'pareja' ? 
            `<strong>${data.nombre}</strong>` : 
            data.nombre;
          
          const equipoTag = data.equipo ? 
            `<span class="team-tag">${data.equipo}</span>` : '';
            
          return `
            <div class="player-item ${data.tipo}">
              ${display} ${equipoTag}
              <button onclick="admin.deleteParticipante('${doc.id}')" title="Eliminar">🗑️</button>
            </div>
          `;
        }).join('');
      });
  }

  async deleteParticipante(id) {
    if (confirm('Eliminar?')) {
      await window.db.collection('participantes').doc(id).delete();
    }
  }

  async generateRound() {
    alert(`🎯 Generando ronda ${this.tournamentType}!\n\nPróximamente...`);
  }

  async resetTournament() {
    if (confirm('Resetear TODO?')) {
      const snapshot = await window.db.collection('participantes').get();
      const batch = window.db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
      alert('✅ Reseteado!');
    }
  }
}

// Inicializar
const admin = new DominoAdmin();
window.admin = admin;