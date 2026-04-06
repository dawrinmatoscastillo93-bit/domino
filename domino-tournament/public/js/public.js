// public/js/public.js
import { db } from './firebase.js';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

class PublicRanking {
  constructor() {
    this.standings = [];
    this.matches = [];
    this.init();
  }

  init() {
    this.loadStandings();
    this.loadCurrentMatches();
    this.loadTournamentInfo();
  }

  loadStandings() {
    const q = query(
      collection(db, 'standings'), 
      orderBy('puntos', 'desc'),
      orderBy('efectividad', 'desc')
    );
    
    onSnapshot(q, (snapshot) => {
      this.standings = snapshot.docs.map(doc => ({
        id: doc.id,
        position: 0,
        ...doc.data()
      }));
      
      this.standings.forEach((standing, index) => {
        standing.position = index + 1;
      });
      
      this.renderStandings();
      document.getElementById('total-players').textContent = 
        `Jugadores: ${this.standings.length}`;
    });
  }

  renderStandings() {
    const container = document.getElementById('standings-list');
    container.innerHTML = this.standings.map(standing => `
      <div class="standing-card">
        <div class="position">${standing.position}</div>
        <div class="player-info">
          <div class="player-name">${standing.nombre}</div>
        </div>
        <div class="stats">
          <div class="stat">
            <div class="stat-label">Puntos</div>
            <div class="stat-value">${standing.puntos || 0}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Victorias</div>
            <div class="stat-value">${standing.ganadas || 0}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Efectividad</div>
            <div class="stat-value">${(standing.efectividad || 0).toFixed(1)}%</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  loadCurrentMatches() {
    const q = query(
      collection(db, 'tables'),
      where('status', '==', 'active')
    );
    
    onSnapshot(q, (snapshot) => {
      this.matches = snapshot.docs.map(doc => doc.data());
      this.renderCurrentMatches();
    });
  }

  renderCurrentMatches() {
    const container = document.getElementById('current-matches-list');
    if (this.matches.length === 0) {
      container.innerHTML = '<p style="text-align: center; opacity: 0.7;">No hay mesas activas</p>';
      return;
    }
    
    container.innerHTML = this.matches.map((match, index) => `
      <div class="current-match">
        <strong>Mesa ${match.mesa} - Ronda ${match.ronda}</strong>
        <div style="margin-top: 10px; font-size: 0.9rem;">
          ${match.jugadores.map(j => `👤 ${j.nombre}`).join(' | ')}
        </div>
        ${match.resultados ? `
          <div style="margin-top: 8px; color: #00ff88;">
            ✅ Resultados registrados
          </div>
        ` : `
          <div style="color: #ff6b6b;">⏳ Esperando resultados</div>
        `}
      </div>
    `).join('');
  }

  loadTournamentInfo() {
    // Cargar info del torneo actual
    const tournamentRef = collection(db, 'tournaments');
    onSnapshot(tournamentRef, (snapshot) => {
      const tournament = snapshot.docs[0]?.data() || {};
      document.getElementById('current-round').textContent = 
        `Ronda: ${tournament.currentRound || 0}`;
    });
  }
}

// Inicializar cuando carga la página
document.addEventListener('DOMContentLoaded', () => {
  new PublicRanking();
});